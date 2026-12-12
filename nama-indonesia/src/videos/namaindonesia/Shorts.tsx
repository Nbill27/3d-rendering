// Shorts.tsx - potongan Shorts vertikal Asal Mula Nama Indonesia
// (INFOIN AJA), adaptasi staging portrait dari Landscape.tsx rev3 yang
// disetujui wowo (ruangan nyata kamera dekat, pijakan darat, peta
// terbaca). Landscape.tsx dan assetlib3d.ts tidak diubah.
// Format 1080x1920, 30 fps, 1627 frame (54.23 dtk). Sembilan shot:
// S01 0-174, S02 175-381, S03 382-611, S18 612-836, S19 837-1037,
// S20 1038-1204, S21 1205-1358, S22 parsial 1359-1434, S40 parsial
// diperpanjang 1435-1626 untuk end card blur.
// Kamera portrait fov 60, camz 6.5-6.7 dengan push-in 0.18, kamera
// y 2.08 ke 1.98 target y 0.98, glide sempit plus minus 0.13 dengan
// target mengikuti 0.6 glide. Posisi x sprite dan env dikompresi ke
// safe zone portrait, Earl kiri Logan kanan tetap, karakter hero
// 50-58 persen tinggi frame (alpha terlihat), kaki sekitar 68-70
// persen frame di atas zona subtitle 72 persen, prop kata dan pelat
// utuh di dalam frame. Shell ruangan dan foreground outdoor
// dikompresi x supaya kusen pintu, lampu gantung, palma, pagar dan
// semak membingkai tepi frame vertikal tanpa menutup karakter.
// Gerakan min 3 per shot dipertahankan dari landscape: glide kamera,
// bob dan ganti pose karakter, sway prop, env dan VFX bergerak,
// termasuk beat U lepas O masuk di S20.
// Subtitle satu kata Full Ricks 96px di zona 72 persen, outline hitam
// tebal tanpa pill, dari subtitleShorts. Label SINGAPURA 1850 frame
// 0-134 di kiri atas aman portrait. Pertanyaan komentar fade in
// frame 1411, tampil saat diucapkan 1435-1531, lalu memudar saat
// blur masuk. End card arahan wowo 2026-12-12: adegan terakhir blur
// bertahap frame 1520-1560 (backdrop-filter 0 ke 18px plus gelap
// tipis, bukan potong hitam), logo YouTube digambar dari kode SVG
// (kotak merah membulat dan segitiga play putih), teks ajakan,
// INFOIN AJA kecil, lalu handle @elbill7761 terbesar, fade dan scale
// in frame 1535-1560, tahan sampai frame akhir 1626.
// Tanpa gambar AI, GLB, ElevenLabs, em dash, en dash. Render hanya
// GitHub Actions, bukan VM.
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
  makeBenderaMerahPutihNI,
  makeDebuKertas,
  makeHurufIndonesia,
  makeKelapaNI,
  makeKepulauanWide,
  makeKilauHuruf,
  makeMejaJurnal1850,
  makePijakanPantai,
  makeRuangJurnalSingapura,
} from "./assetlib3d";
import { SUBTITLE_WORDS_SHORTS } from "./subtitleShorts";

export const SHORTS_FRAMES = 1627;
const FPS = 30;

type V3 = [number, number, number];
type EnvSpec = { key: string; x: number; y: number; z: number; s: number; rot: number };
type SprSpec = {
  id: string; x: number; y: number; z: number; h: number;
  bob?: number; sway?: number; mirror?: boolean; altId?: string;
  moveToX?: number; moveToY?: number; moveU?: [number, number];
  fadeIn?: [number, number]; fadeOut?: [number, number];
};
type ShotSpec = {
  id: string; a: number; b: number; mid: number; pal: string;
  camz: number; glide: number; env: EnvSpec[]; spr: SprSpec[];
};

// Manifest 3D/VFX builders yang dipakai 9 shot Shorts.
const ENV_BUILDERS: Record<string, () => Asset3D> = {
  ruangJurnal: makeRuangJurnalSingapura,
  kepulauanWide: makeKepulauanWide,
  pijakan: makePijakanPantai,
  kelapa: makeKelapaNI,
  meja: makeMejaJurnal1850,
  huruf3d: makeHurufIndonesia,
  bendera3d: () => makeBenderaMerahPutihNI(3.8),
  kilau: () => makeKilauHuruf(1.15),
  debu: () => makeDebuKertas(1.1),
};

// 2D manifest assets used: pixel size and pivot exactly as MANIFEST_2D.json.
const SPRITES: Record<string, { w: number; h: number; pivot: [number, number] }> = {
  CHAR_EARL_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_EARL_WRITE: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_LOGAN_POINT: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_LOGAN_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PENDUDUK_PULAU: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PENDUDUK_PULAU_2: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEMUDA_1928_2: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  PROP_DOKUMEN_INDUNESIA_CORET: { w: 980, h: 680, pivot: [0.5, 0.5] },
  PROP_HURUF_O: { w: 520, h: 620, pivot: [0.5, 0.5] },
  PROP_HURUF_U: { w: 520, h: 620, pivot: [0.5, 0.5] },
  PROP_KATA_INDONESIA: { w: 1700, h: 560, pivot: [0.5, 0.5] },
  PROP_KATA_INDUNESIA: { w: 1500, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_1850: { w: 760, h: 460, pivot: [0.5, 0.5] },
  PROP_TANDA_TANYA: { w: 560, h: 640, pivot: [0.5, 0.5] },
};
type TexMap = Record<string, THREE.Texture>;

let texPromise: Promise<TexMap> | null = null;
const loadTextures = (): Promise<TexMap> => {
  if (!texPromise) {
    const loader = new THREE.TextureLoader();
    texPromise = Promise.all(
      Object.keys(SPRITES).map(async (id) => {
        const tex = await loader.loadAsync(staticFile(`landscape-assets/${id}.png`));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        return [id, tex] as const;
      }),
    ).then((entries) => Object.fromEntries(entries));
  }
  return texPromise;
};


// Frame table Shorts, remap dari shot landscape yang sama. Durasi
// S01-S21 sama persis dengan landscape, S22 parsial 76 frame, S40
// parsial diperpanjang 192 frame untuk end card blur. Staging x
// dikompresi portrait: karakter hero x kiri -0.64 sampai -0.70, kanan 0.50-0.66,
// karakter kanan
// di-mirror supaya gestur menunjuk ke tengah bukan kepotong tepi,
// prop kata lebar diturunkan tingginya supaya utuh, env kepulauan
// diskala 0.5 supaya peta terbaca utuh di lebar portrait, balok
// huruf diskala 0.46 supaya utuh di foreground bawah.
const SHOTS: ShotSpec[] = [
  { id: "S01", a: 0, b: 175, mid: 87, pal: "interior", camz: 6.55, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -1.9, s: 1.25, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.35, s: 0.9, rot: 0 }, { key: "debu", x: 0.35, y: 1.45, z: -0.35, s: 0.42, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -0.68, y: 0, z: 0.95, h: 3.65, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 0.56, y: 0, z: 0.95, h: 3.65, bob: 0.028, mirror: true, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.58, z: 0.45, h: 0.92, sway: 0.012 }, { id: "PROP_PELAT_1850", x: 0, y: 2.72, z: 0.45, h: 0.68, sway: 0.012 }] },
  { id: "S02", a: 175, b: 382, mid: 278, pal: "day", camz: 6.7, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -2.7, s: 0.5, rot: 0 }, { key: "kelapa", x: -1.7, y: 0, z: -1.2, s: 0.6, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -0.70, y: 0, z: 0.95, h: 3.7, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 0.54, y: 0, z: 0.95, h: 3.7, bob: 0.028, mirror: true }, { id: "PROP_TANDA_TANYA", x: 0, y: 3.58, z: 0.45, h: 1.1, sway: 0.012 }] },
  { id: "S03", a: 382, b: 612, mid: 497, pal: "interior", camz: 6.55, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -1.9, s: 1.25, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.4, s: 0.88, rot: 0 }, { key: "debu", x: -0.35, y: 1.45, z: -0.35, s: 0.42, rot: 0 }],
    spr: [{ id: "CHAR_EARL_WRITE", x: -0.68, y: 0, z: 0.95, h: 3.5, bob: 0.028, altId: "CHAR_EARL_STAND" }, { id: "CHAR_LOGAN_POINT", x: 0.56, y: 0, z: 0.95, h: 3.5, bob: 0.028, mirror: true, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: -0.18, y: 3.42, z: 0.45, h: 1.22, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 0.92, y: 3.78, z: 0.45, h: 0.72, sway: 0.012 }] },
  { id: "S18", a: 612, b: 837, mid: 724, pal: "day", camz: 6.7, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -2.7, s: 0.5, rot: 0 }, { key: "debu", x: 0.4, y: 1.45, z: -0.35, s: 0.42, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -0.68, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_PENDUDUK_PULAU_2", x: 0.54, y: 0, z: 0.95, h: 3.6, bob: 0.028, mirror: true }, { id: "PROP_KATA_INDUNESIA", x: -0.3, y: 3.62, z: 0.45, h: 0.8, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 1.28, y: 3.68, z: 0.45, h: 0.68, sway: 0.012 }] },
  { id: "S19", a: 837, b: 1038, mid: 937, pal: "interior", camz: 6.55, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -1.9, s: 1.25, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.45, s: 0.92, rot: 0 }, { key: "debu", x: 0.1, y: 1.45, z: -0.35, s: 0.42, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -0.64, y: 0, z: 0.95, h: 3.8, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_POINT", x: 0.50, y: 0, z: 0.95, h: 3.85, bob: 0.028, mirror: true, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: 0, y: 3.55, z: 0.45, h: 1.35, sway: 0.035, moveToY: 2.85, moveU: [0.15, 0.75] }, { id: "PROP_HURUF_U", x: -0.92, y: 2.25, z: 0.45, h: 0.85, sway: 0.012 }] },
  { id: "S20", a: 1038, b: 1205, mid: 1121, pal: "interior", camz: 6.5, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -1.9, s: 1.25, rot: 0 }, { key: "meja", x: -0.1, y: 0, z: -0.45, s: 0.92, rot: 0 }, { key: "kilau", x: -0.2, y: 1.45, z: 0.05, s: 0.75, rot: 0 }],
    spr: [{ id: "CHAR_LOGAN_POINT", x: 0.50, y: 0, z: 0.95, h: 3.85, bob: 0.028, mirror: true, altId: "CHAR_LOGAN_STAND" }, { id: "CHAR_EARL_STAND", x: -0.70, y: 0, z: 0.95, h: 3.4, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "PROP_KATA_INDUNESIA", x: -0.2, y: 3.62, z: 0.45, h: 0.88, sway: 0.012 }, { id: "PROP_HURUF_U", x: -0.2, y: 2.35, z: 0.45, h: 1.05, sway: 0.012, moveToX: -1.25, moveToY: 3.55, moveU: [0.3, 0.85], fadeOut: [0.55, 0.95] }, { id: "PROP_HURUF_O", x: 1.05, y: 1.65, z: 0.45, h: 1.05, sway: 0.012, moveToX: -0.2, moveToY: 2.35, moveU: [0.35, 0.9] }] },
  { id: "S21", a: 1205, b: 1359, mid: 1282, pal: "day", camz: 6.7, glide: 1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -2.7, s: 0.5, rot: 0 }, { key: "kilau", x: 0, y: 2.65, z: 0, s: 0.85, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -0.68, y: 0, z: 0.95, h: 3.65, bob: 0.028 }, { id: "CHAR_LOGAN_POINT", x: 0.54, y: 0, z: 0.95, h: 3.8, bob: 0.028, mirror: true, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_HURUF_O", x: 0, y: 3.58, z: 0.45, h: 1.2, sway: 0.012 }] },
  { id: "S22", a: 1359, b: 1435, mid: 1397, pal: "dawn", camz: 6.65, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -2.8, s: 0.5, rot: 0 }, { key: "huruf3d", x: 0, y: 0, z: 1.0, s: 0.46, rot: 0 }, { key: "kilau", x: 1.0, y: 2.35, z: 0.05, s: 0.72, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -0.70, y: 0, z: 0.95, h: 3.55, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 0.56, y: 0, z: 0.95, h: 3.55, bob: 0.028, mirror: true, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.66, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S40", a: 1435, b: 1627, mid: 1501, pal: "dawn", camz: 6.65, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -2.8, s: 0.5, rot: 0 }, { key: "huruf3d", x: 0, y: 0, z: 1.0, s: 0.46, rot: 0 }, { key: "bendera3d", x: -1.85, y: 0, z: 0.1, s: 0.85, rot: 0 }, { key: "kilau", x: 1.0, y: 2.5, z: 0.4, s: 0.72, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -0.70, y: 0, z: 0.95, h: 3.6, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_2", x: 0.66, y: 0, z: 0.95, h: 3.6, bob: 0.028, mirror: true }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.66, z: 0.45, h: 0.95, sway: 0.012 }] },
];

const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glideEase = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Palette = {
  bg: string; ground: string; hemiSky: string; hemiGround: string;
  hemi: number; key: string; keyI: number; rim: string; rimI: number;
};
const PALETTES: Record<string, Palette> = {
  dawn: { bg: "#E8D9BE", ground: "#7A6A4E", hemiSky: "#FFF0D8", hemiGround: "#6A5A44", hemi: 1.1, key: "#FFE0B0", keyI: 2.35, rim: "#FFC080", rimI: 1.0 },
  day: { bg: "#BFE0EE", ground: "#7A8A4E", hemiSky: "#EAF6FF", hemiGround: "#6A7A4A", hemi: 1.2, key: "#FFF1D8", keyI: 2.5, rim: "#FFE8B0", rimI: 0.9 },
  interior: { bg: "#4A3826", ground: "#5A4030", hemiSky: "#FFE2B8", hemiGround: "#3A2A1C", hemi: 1.15, key: "#FFD9A8", keyI: 2.2, rim: "#FFB060", rimI: 1.1 },
};

type Updater = (frame: number, u: number, t: number, camPos: THREE.Vector3) => void;
type BuiltShot = { group: THREE.Group; palette: Palette; update: Updater };

// Shell staging anti-studio portrait: ruangan tertutup yang membingkai
// shot dari dekat kamera untuk palet interior, dan tanah bertekstur plus
// foreground tepi frame vertikal dan horizon terisi untuk palet outdoor.
// Ini staging infrastructure seperti backdrop silinder dan ground disc
// lama, bukan aset manifest baru. Tekstur canvas prosedural di-cache
// bersama antar shot dan tidak pernah di-dispose karena grup shot
// di-cache.
type ShellVariant = "room" | "island";

const shellTexCache = new Map<string, THREE.CanvasTexture>();
const shellTexture = (kind: string): THREE.CanvasTexture => {
  const cached = shellTexCache.get(kind);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d") as CanvasRenderingContext2D;
  let seed = 987654321;
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const skyTop: Record<string, string> = {
    sky_dawn: "#F2C894", sky_day: "#9CC8E4", sky_dusk: "#E8A878", sky_merdeka: "#A8D0E8",
  };
  if (kind.startsWith("sky_")) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, skyTop[kind] ?? "#BFE0EE");
    grad.addColorStop(0.72, "#F6E8CC");
    grad.addColorStop(1, "#E8D9BE");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    const base: Record<string, string> = {
      wood: "#8A6844", dock: "#7A5C38", grass: "#6E8A44",
      sand: "#C9B184", dirt: "#7A6242", stone: "#8A8578",
    };
    ctx.fillStyle = base[kind] ?? "#7A6A4E";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rnd() > 0.5 ? "rgba(255,244,214,0.10)" : "rgba(24,16,8,0.12)";
      ctx.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 1 + rnd() * 3);
    }
    if (kind === "wood" || kind === "dock") {
      for (let row = 0; row < 4; row++) {
        const y = row * 64;
        ctx.fillStyle = row % 2 ? "rgba(255,230,190,0.07)" : "rgba(30,18,8,0.08)";
        ctx.fillRect(0, y, 256, 64);
        ctx.fillStyle = "rgba(28,16,6,0.75)";
        ctx.fillRect(0, y, 256, 3);
        ctx.fillRect(((row * 97) % 256), y, 3, 64);
        ctx.strokeStyle = "rgba(52,32,14,0.35)";
        for (let gLine = 0; gLine < 7; gLine++) {
          ctx.beginPath();
          const gy = y + 8 + rnd() * 50;
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(80, gy + rnd() * 6 - 3, 170, gy + rnd() * 6 - 3, 256, gy);
          ctx.stroke();
        }
      }
    } else if (kind === "grass") {
      ctx.strokeStyle = "rgba(38,66,26,0.55)";
      for (let i = 0; i < 900; i++) {
        const x = rnd() * 256;
        const y = rnd() * 256;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + rnd() * 4 - 2, y - 4 - rnd() * 6);
        ctx.stroke();
      }
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = "rgba(122,98,58,0.20)";
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 12 + rnd() * 26, 6 + rnd() * 12, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === "stone") {
      ctx.strokeStyle = "rgba(40,36,30,0.6)";
      ctx.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(256, i * 64); ctx.stroke();
      }
    } else {
      for (let i = 0; i < 34; i++) {
        ctx.fillStyle = rnd() > 0.5 ? "rgba(255,240,205,0.14)" : "rgba(70,50,28,0.16)";
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 14 + rnd() * 34, 7 + rnd() * 16, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (!kind.startsWith("sky_")) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 12);
  }
  shellTexCache.set(kind, tex);
  return tex;
};

class ShotBuilder {
  group = new THREE.Group();
  updaters: Updater[] = [];
  constructor(
    private tex: TexMap,
    palette: Palette,
    private pal: string,
    variant: ShellVariant,
  ) {
    const hemi = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, palette.hemi);
    this.group.add(hemi);
    const key = new THREE.DirectionalLight(palette.key, palette.keyI);
    key.position.set(7, 11, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -4;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 45;
    key.shadow.bias = -0.0004;
    this.group.add(key);
    const fill = new THREE.DirectionalLight("#DCE8F4", 0.5);
    fill.position.set(-8, 5, 7);
    this.group.add(fill);
    const rim = new THREE.DirectionalLight(palette.rim, palette.rimI);
    rim.position.set(-6, 8, -9);
    this.group.add(rim);
    if (variant === "island") {
      this.outdoorShell();
    } else {
      this.roomShell();
    }
  }

  private std(color: string, rough = 0.95): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  }

  private texMat(kind: string, tint = "#FFFFFF"): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      map: shellTexture(kind), color: tint, roughness: 1, metalness: 0,
    });
  }

  private box(
    w: number, h: number, d: number, mat: THREE.Material,
    x: number, y: number, z: number, ry = 0, rz = 0,
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(0, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    this.group.add(m);
    return m;
  }

  private cyl(
    rt: number, rb: number, h: number, mat: THREE.Material,
    x: number, y: number, z: number, seg = 12,
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    this.group.add(m);
    return m;
  }

  private sph(
    r: number, mat: THREE.Material, x: number, y: number, z: number, sy = 1,
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
    m.position.set(x, y, z);
    m.scale.y = sy;
    m.castShadow = true;
    m.receiveShadow = true;
    this.group.add(m);
    return m;
  }

  private groundPlane(kind: string, tint: string, w: number, d: number, z: number): void {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.texMat(kind, tint));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, z);
    ground.receiveShadow = true;
    this.group.add(ground);
  }

  /** Ruangan tertutup portrait membingkai shot: lantai kayu sampai
   *  bawah kamera, dinding belakang dan samping, langit-langit dan
   *  balok sudut atas, kusen pintu dan lampu gantung dekat kamera di
   *  tepi frame vertikal. X foreground dikompresi dari landscape
   *  (kusen dalam di x plus minus 0.98, NDC sekitar 0.96) supaya
   *  membingkai tanpa menutup karakter hero.
   *  Tengah frame bebas untuk subjek dan pelat. */
  private roomShell(): void {
    const trim = this.std("#4A3220");
    const trimLight = this.std("#8A6844");
    this.groundPlane("wood", "#C8A888", 60, 44, -6);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(36, 14), this.std("#77593A"));
    back.position.set(0, 4.6, -10.5);
    back.receiveShadow = true;
    this.group.add(back);
    for (const side of [-1, 1]) {
      const sideWall = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 14), this.std("#5E452C"),
      );
      sideWall.position.set(side * 4.6, 4.6, -3);
      sideWall.rotation.y = -side * Math.PI / 2;
      sideWall.receiveShadow = true;
      this.group.add(sideWall);
    }
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 30), this.std("#4E3826"),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 6.1, -4);
    this.group.add(ceiling);
    for (const bz of [1.6, -0.4, -2.4, -4.4]) this.box(10, 0.32, 0.34, trim, 0, 5.72, bz);
    // Balok langit-langit sudut atas dekat kamera, tengah atas bebas
    // untuk prop kata.
    for (const side of [-1, 1]) this.box(0.9, 0.3, 0.32, trim, side * 1.25, 3.3, 3.42);
    // Karpet tengah lantai foreground mengisi bawah frame vertikal,
    // strip lantai kosong hilang.
    this.box(3.3, 0.03, 2.9, this.std("#4E2A20"), 0, 0.012, 2.55);
    this.box(3.0, 0.035, 2.55, this.std("#6E342A"), 0, 0.02, 2.55);

    const swayers: Array<{ m: THREE.Object3D; phase: number; amp: number }> = [];
    for (const side of [-1, 1]) {
      // Kusen pintu dan panel dinding dekat kamera, seperti kamera
      // berdiri di ambang ruangan.
      this.box(0.55, 4.9, 0.28, this.std("#5E452C"), side * 1.3, 2.45, 3.42);
      this.box(0.2, 4.7, 0.42, trim, side * 1.12, 2.35, 3.42);
      this.box(0.08, 4.7, 0.46, trimLight, side * 1.02, 2.35, 3.42);
      this.box(0.55, 0.9, 0.32, trim, side * 1.3, 0.45, 3.42);
      const curtain = this.box(0.1, 3.2, 0.08, this.std("#5E2A22"), side * 1.04, 2.2, 3.3);
      swayers.push({ m: curtain, phase: side * 2.3, amp: 0.014 });
      // Lampu gantung sudut atas, berayun halus dan berkedip lembut.
      const lamp = new THREE.Group();
      lamp.position.set(side * 0.98, 3.52, 3.32);
      this.group.add(lamp);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), this.std("#2A2018"));
      cord.position.y = -0.21;
      lamp.add(cord);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.28, 18), this.std("#6E4E22", 0.6),
      );
      shade.position.y = -0.56;
      shade.castShadow = true;
      lamp.add(shade);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: "#FFE2B8", emissive: "#FFC080", emissiveIntensity: 1.6, roughness: 0.4,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), bulbMat);
      bulb.position.y = -0.72;
      lamp.add(bulb);
      swayers.push({ m: lamp, phase: side * 0.9, amp: 0.045 });
      this.updaters.push((_frame, _u, t) => {
        bulbMat.emissiveIntensity = 1.6 + 0.18 * Math.sin(t * 9.1 + side) + 0.07 * Math.sin(t * 23.7);
      });
    }
    this.updaters.push((_frame, _u, t) => {
      for (const s of swayers) s.m.rotation.z = Math.sin(t * 1.35 + s.phase) * s.amp;
    });
  }

  /** Outdoor portrait anti-studio: langit gradasi, bukit dan barisan
   *  pohon di horizon, tanah bertekstur sampai bawah kamera,
   *  foreground tepi frame vertikal (palma, pagar, semak, batu,
   *  rumput) dikompresi x ke sudut frame, awan dan burung bergerak.
   *  Tengah frame bebas untuk subjek, peta dan prop. */
  private outdoorShell(): void {
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 38),
      new THREE.MeshBasicMaterial({ map: shellTexture("sky_" + this.pal), fog: false }),
    );
    sky.position.set(0, 9.5, -24);
    this.group.add(sky);
    const groundKind = this.pal === "dawn" ? "sand" : "grass";
    this.groundPlane(groundKind, "#FFFFFF", 120, 84, -14);
    // Jalan tanah tengah menuju subjek, lantai depan tidak polos.
    this.box(1.7, 0.025, 8.5, this.texMat("sand", "#E4D2AC"), 0, 0.012, 0.9);
    // Bukit jauh dan barisan pohon horizon.
    const hillMat = this.std("#5E7A4E");
    for (const [hx, hs] of [[-7, 7], [0, 9], [7, 7]] as Array<[number, number]>) {
      const hill = this.sph(1, hillMat, hx, 0.2, -18.5, 1);
      hill.scale.set(hs, 2.3, 2.6);
      hill.castShadow = false;
    }
    const trunkMat = this.std("#5A4230");
    const leafMat = this.std("#3E6A34");
    for (let i = -7; i <= 7; i++) {
      const x = i * 1.45 + ((i % 3) * 0.3);
      const z = -12.5 - (Math.abs(i) % 3) * 1.1;
      const hgt = 1.5 + ((Math.abs(i) * 37) % 10) * 0.09;
      this.cyl(0.09, 0.13, hgt, trunkMat, x, hgt / 2, z, 8);
      const canopy = this.sph(0.85, leafMat, x, hgt + 0.55, z, 0.82);
      canopy.castShadow = false;
    }
    // Awan melayang dan burung melintas, latar selalu hidup.
    const cloudMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF", roughness: 1, transparent: true, opacity: 0.92,
    });
    for (let i = 0; i < 4; i++) {
      const cloud = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 + (k % 2) * 0.22, 14, 10), cloudMat);
        puff.position.set(k * 0.72 - 1.08, (k % 2) * 0.16, 0);
        puff.scale.y = 0.55;
        cloud.add(puff);
      }
      const baseX = -6 + i * 4;
      cloud.position.set(baseX, 5.7 + (i % 2) * 1.0, -14.5 - i * 1.2);
      this.group.add(cloud);
      this.updaters.push((_frame, _u, t) => {
        cloud.position.x = baseX + Math.sin(t * 0.07 + i * 2.1) * 1.3;
      });
    }
    for (let i = 0; i < 3; i++) {
      const bird = new THREE.Group();
      const wingMat = this.std("#33373D");
      const wings: THREE.Mesh[] = [];
      for (const side of [-1, 1]) {
        const wingGeo = new THREE.BoxGeometry(0.46, 0.04, 0.13);
        wingGeo.translate(side * 0.23, 0, 0);
        const wing = new THREE.Mesh(wingGeo, wingMat);
        bird.add(wing);
        wings.push(wing);
      }
      bird.position.set(0, 5.4, -11);
      this.group.add(bird);
      this.updaters.push((_frame, _u, t) => {
        const k = (t * 0.022 + i * 0.37) % 1;
        bird.position.x = -8 + k * 16;
        bird.position.y = 5.3 + i * 0.45 + Math.sin(t * 1.7 + i * 2.2) * 0.22;
        const flap = Math.sin(t * 9 + i * 1.9) * 0.55;
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      });
    }
    // Foreground tepi frame dekat kamera, tengah bebas.
    const darkWood = this.std("#5A4230");
    const swayers: Array<{ m: THREE.Object3D; phase: number; amp: number }> = [];
    for (const side of [-1, 1]) {
      // Batang palma miring dan pelepah sudut atas.
      const trunk = this.cyl(0.09, 0.15, 4.7, this.std("#7A5E42"), side * 1.28, 2.3, 3.15, 10);
      trunk.rotation.z = side * 0.1;
      const fronds = new THREE.Group();
      fronds.position.set(side * 1.04, 4.58, 3.15);
      fronds.scale.x = side;
      this.group.add(fronds);
      for (let i = 0; i < 6; i++) {
        const frondGeo = new THREE.BoxGeometry(1.35, 0.05, 0.3);
        frondGeo.translate(0.62, 0, 0);
        const frond = new THREE.Mesh(frondGeo, this.std("#4E7A3E"));
        frond.rotation.set(0, (i - 2.5) * 0.42, 0.55 - i * 0.19);
        frond.castShadow = true;
        fronds.add(frond);
      }
      swayers.push({ m: fronds, phase: side * 0.7, amp: 0.03 });
      // Pagar, semak, batu, dan rumput sudut bawah.
      for (let i = 0; i < 4; i++) {
        this.box(0.09, 0.85, 0.09, darkWood, side * (1.0 + i * 0.3), 0.42, 3.28);
      }
      this.box(1.15, 0.08, 0.06, darkWood, side * 1.28, 0.68, 3.28, 0, side * 0.03);
      this.box(1.15, 0.08, 0.06, darkWood, side * 1.28, 0.34, 3.28, 0, side * 0.03);
      this.sph(0.48, leafMat, side * 1.28, 0.24, 3.25, 0.62);
      this.sph(0.34, this.std("#4E7A3E"), side * 1.05, 0.18, 3.45, 0.6);
      this.sph(0.28, this.std("#8A8578"), side * 0.95, 0.12, 3.55, 0.55);
      for (let i = 0; i < 5; i++) {
        const tuft = new THREE.Mesh(
          new THREE.ConeGeometry(0.09, 0.44, 7), this.std("#55853F"),
        );
        tuft.position.set(side * (0.85 + i * 0.2), 0.2, 3.45 - (i % 2) * 0.22);
        tuft.castShadow = true;
        this.group.add(tuft);
        swayers.push({ m: tuft, phase: i * 1.1 + side, amp: 0.07 });
      }
    }
    this.updaters.push((_frame, _u, t) => {
      for (const s of swayers) s.m.rotation.z = Math.sin(t * 1.55 + s.phase) * s.amp;
    });
  }

  add3(spec: EnvSpec): void {
    const asset = ENV_BUILDERS[spec.key]();
    asset.g.position.set(spec.x, spec.y, spec.z);
    asset.g.rotation.y = spec.rot;
    asset.g.scale.setScalar(spec.s);
    this.group.add(asset.g);
    const offset = (spec.x + 7) * 0.37 + (spec.z + 5) * 0.19;
    this.updaters.push((_frame, _u, t) => asset.update(offset + t));
  }

  spritePlane(id: string, height: number, fade: boolean): THREE.Mesh {
    const meta = SPRITES[id];
    const width = height * (meta.w / meta.h);
    const geo = new THREE.PlaneGeometry(width, height);
    // Translate so the manifest pivot sits at the group origin.
    geo.translate((0.5 - meta.pivot[0]) * width, (meta.pivot[1] - 0.5) * height, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: this.tex[id],
      transparent: fade,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
      roughness: 0.92,
      metalness: 0,
      emissive: "#FFFFFF",
      emissiveMap: this.tex[id],
      emissiveIntensity: 0.3,
    });
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = false;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex[id],
      alphaTest: 0.08,
    });
    return m;
  }

  /** 2D manifest sprite grounded in the 3D set, billboarded to camera.
   *  Characters bob and breathe and swap to their alternate manifest
   *  pose every 60 frames; the mid frame always shows the primary pose.
   *  Props sway. Move and fade windows drive the U lepas, O masuk
   *  continuity beat. Feet pivot at the manifest pivot. */
  sprite(spec: SprSpec, mid: number): void {
    const fade = Boolean(spec.fadeIn || spec.fadeOut);
    const g = new THREE.Group();
    const primary = this.spritePlane(spec.id, spec.h, fade);
    g.add(primary);
    let alt: THREE.Mesh | null = null;
    if (spec.altId) {
      alt = this.spritePlane(spec.altId, spec.h, fade);
      alt.visible = false;
      g.add(alt);
    }
    g.position.set(spec.x, spec.y, spec.z);
    this.group.add(g);
    const phase = (spec.x + 6) * 1.31 + spec.h;
    this.updaters.push((frame, u, t, camPos) => {
      const mu = spec.moveU
        ? glideEase((u - spec.moveU[0]) / Math.max(0.01, spec.moveU[1] - spec.moveU[0]))
        : glideEase(u);
      const px = lerp(spec.x, spec.moveToX ?? spec.x, mu);
      const py = lerp(spec.y, spec.moveToY ?? spec.y, mu);
      const bob = spec.bob ? Math.abs(Math.sin(t * Math.PI * 2 * 0.85 + phase)) * spec.bob : 0;
      g.position.set(px, py + bob, spec.z);
      g.rotation.y = Math.atan2(camPos.x - px, camPos.z - spec.z);
      g.rotation.z = (spec.sway ? Math.sin(t * 1.7 + phase) * spec.sway : 0)
        + (spec.bob ? Math.sin(t * Math.PI * 2 * 0.85 + phase) * 0.012 : 0);
      const breathe = 1 + 0.008 * Math.sin(t * 2.1 + phase);
      g.scale.set((spec.mirror ? -1 : 1) * breathe, breathe, 1);
      if (alt) {
        const step = Math.floor((frame - mid) / 60);
        const showAlt = Math.abs(step % 2) === 1;
        primary.visible = !showAlt;
        alt.visible = showAlt;
      }
      if (fade) {
        let opacity = 1;
        if (spec.fadeIn) opacity = Math.min(opacity, clamp01((u - spec.fadeIn[0]) / (spec.fadeIn[1] - spec.fadeIn[0])));
        if (spec.fadeOut) opacity = Math.min(opacity, 1 - clamp01((u - spec.fadeOut[0]) / (spec.fadeOut[1] - spec.fadeOut[0])));
        for (const m of [primary, alt]) {
          if (m) (m.material as THREE.MeshStandardMaterial).opacity = opacity;
        }
        g.visible = opacity > 0.01;
      }
    });
  }

  pointLight(pos: V3, color: string, intensity: number): void {
    const light = new THREE.PointLight(color, intensity, 12, 1.8);
    light.position.set(...pos);
    this.group.add(light);
    this.updaters.push((_frame, _u, t) => {
      light.intensity = intensity * (0.88 + 0.12 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7));
    });
  }
}

const buildShot = (shot: ShotSpec, tex: TexMap): BuiltShot => {
  const palette = PALETTES[shot.pal];
  const variant: ShellVariant = shot.pal === "interior" ? "room" : "island";
  const b = new ShotBuilder(tex, palette, shot.pal, variant);
  for (const e of shot.env) b.add3(e);
  for (const s of shot.spr) b.sprite(s, shot.mid);
  if (variant === "room") {
    b.pointLight([1.4, 2.6, 2.2], "#FFC080", 16);
    b.pointLight([-1.5, 2.2, 1.6], "#FFB060", 11);
  }
  return {
    group: b.group,
    palette,
    update: (frame, u, t, camPos) => {
      for (const fn of b.updaters) fn(frame, u, t, camPos);
    },
  };
};

// Shot groups are built once and cached, never unmounted. Unmounting a
// shot group would let R3F dispose geometry, material and texture, and
// assetlib3d shares cached canvas textures across builders, so a disposed
// shared texture could break later shots in a full render (Phase6 lesson).
const shotCache = new Map<string, BuiltShot>();

const Inner: React.FC<{ tex: TexMap }> = ({ tex }) => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  if (!shotCache.has(shot.id)) shotCache.set(shot.id, buildShot(shot, tex));
  const built = shotCache.get(shot.id) as BuiltShot;
  const { camera, scene } = useThree();
  for (const [id, b] of shotCache) b.group.visible = id === shot.id;
  const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
  const t = (frame - shot.a) / FPS;
  // Kamera portrait di dalam ruangan: fov 60, camz shot 6.5-6.7
  // dengan push-in halus 0.18, kamera y 2.08 ke 1.98 target y 0.98
  // supaya prop kata di atas, karakter hero 50-58 persen tinggi
  // frame, kaki sekitar 68-70 persen di atas zona subtitle 72
  // persen, dan lantai foreground mengisi bawah frame. Glide sempit
  // plus minus 0.16, target mengikuti 0.55 glide supaya subjek tepi
  // dan foreground ruangan tidak kepotong atau menutup tengah.
  const gx = shot.glide * lerp(-0.13, 0.13, glideEase(u));
  const camPos = new THREE.Vector3(gx, lerp(2.08, 1.98, glideEase(u)), shot.camz - 0.18 * glideEase(u));
  const target = new THREE.Vector3(gx * 0.6, 0.98, -0.8);
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 60;
  cam.position.copy(camPos);
  cam.lookAt(target);
  cam.updateProjectionMatrix();
  scene.background = new THREE.Color(built.palette.bg);
  scene.fog = new THREE.Fog(built.palette.bg, 16, 52);
  built.update(frame, u, t, camPos);
  return (
    <>
      {[...shotCache.entries()].map(([id, b]) => (
        <primitive key={id} object={b.group} />
      ))}
    </>
  );
};

// Subtitle satu kata Full Ricks: Poppins ExtraBold 96px di zona 72
// persen (paddingTop 1382 dari 1920), putih outline hitam tebal
// tanpa pill. Kata sangat panjang diperkecil secukupnya supaya utuh
// di lebar 1080, kata normal tetap 96px.
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = SUBTITLE_WORDS_SHORTS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  const size = Math.min(96, Math.floor(960 / (Math.max(word.length, 1) * 0.62)));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1382, pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", maxWidth: 1020, padding: "0 16px", whiteSpace: "nowrap",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: 1,
        WebkitTextStroke: "8px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "7px 7px 0 #0B0B0B",
      }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};

// Label tempat dan tahun, frame 0-134 saja, kiri atas aman portrait
// di atas prop kata S01.
const PlaceLabel: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 135) return null;
  const opacity = Math.min(clamp01(f / 12), clamp01((135 - f) / 12));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        position: "absolute", left: 48, top: 64, opacity,
        background: "rgba(26, 18, 10, 0.78)", borderLeft: "8px solid #E8B83A",
        padding: "14px 26px 14px 22px",
        color: "#F6F1E2", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 3, whiteSpace: "nowrap",
      }}>
        SINGAPURA 1850
      </div>
    </AbsoluteFill>
  );
};

// Pertanyaan komentar: fade in frame 1411-1435, tampil saat
// diucapkan sekitar frame 1435-1531 di tengah frame (tidak menutup
// kata INDONESIA di atas dan subtitle di zona 72 persen), lalu
// memudar frame 1520-1552 saat blur end card masuk supaya tidak
// dobel teks dengan ajakan nonton full.
const CtaOverlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1411 || f >= 1552) return null;
  const opacity = Math.min(clamp01((f - 1411) / 24), 1 - clamp01((f - 1520) / 32));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11 }}>
      <div style={{
        position: "absolute", top: 852, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 56, lineHeight: 1.25, padding: "0 96px", opacity,
        WebkitTextStroke: "5px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "6px 6px 0 #0B0B0B",
      }}>
        Menurutmu, nama Indonesia ini cocok, atau mending ganti?
      </div>
    </AbsoluteFill>
  );
};

// End card arahan wowo 2026-12-12: adegan terakhir blur bertahap
// frame 1520-1560 (backdrop-filter blur 0 ke 18px plus gelap tipis,
// bukan potong hitam), lalu logo YouTube digambar dari kode SVG
// (kotak merah membulat dan segitiga play putih, bukan gambar AI
// atau aset berlisensi), teks ajakan, INFOIN AJA kecil, dan handle
// @elbill7761 paling besar dan menonjol. Fade dan scale in frame
// 1535-1560, tahan sampai frame akhir 1626. Subtitle selesai frame
// 1531 sebelum blur penuh, pertanyaan komentar sudah memudar.
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1520) return null;
  const blurU = glideEase((f - 1520) / 40);
  const cardU = glideEase((f - 1535) / 25);
  return (
    <>
      <AbsoluteFill style={{
        pointerEvents: "none", zIndex: 20,
        backdropFilter: `blur(${(blurU * 18).toFixed(2)}px)`,
        WebkitBackdropFilter: `blur(${(blurU * 18).toFixed(2)}px)`,
        background: `rgba(12, 9, 6, ${(blurU * 0.28).toFixed(3)})`,
      }} />
      <AbsoluteFill style={{
        pointerEvents: "none", zIndex: 21,
        alignItems: "center", justifyContent: "flex-start", paddingTop: 392,
        opacity: cardU,
        transform: `scale(${(0.92 + cardU * 0.08).toFixed(3)})`,
      }}>
        <svg width={308} height={216} viewBox="0 0 308 216" role="img" aria-label="YouTube">
          <rect x={4} y={4} width={300} height={208} rx={48} fill="#FF0000" />
          <polygon points="126,62 126,154 206,108" fill="#FFFFFF" />
        </svg>
        <div style={{
          marginTop: 54, textAlign: "center", padding: "0 84px",
          color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
          fontSize: 86, lineHeight: 1.16,
          WebkitTextStroke: "6px #0B0B0B", paintOrder: "stroke fill",
          textShadow: "7px 7px 0 #0B0B0B",
        }}>
          Nonton full-nya di YouTube aku
        </div>
        <div style={{
          marginTop: 52, textAlign: "center",
          color: "#F6F1E2", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
          fontSize: 44, letterSpacing: 8,
          WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
          textShadow: "4px 4px 0 #0B0B0B",
        }}>
          INFOIN AJA
        </div>
        <div style={{
          marginTop: 18, textAlign: "center", whiteSpace: "nowrap",
          color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
          fontSize: 112, lineHeight: 1.1,
          WebkitTextStroke: "8px #0B0B0B", paintOrder: "stroke fill",
          textShadow: "8px 8px 0 #0B0B0B",
        }}>
          @elbill7761
        </div>
      </AbsoluteFill>
    </>
  );
};

export const NamaIndonesiaShorts: React.FC = () => {
  const [tex, setTex] = useState<TexMap | null>(null);
  const [handle] = useState(() => delayRender("Loading Shorts manifest PNG assets and Poppins font"));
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
  const bg = useMemo(() => PALETTES[shotAt(0).pal].bg, []);
  return (
    <AbsoluteFill style={{ background: bg }}>
      {tex ? (
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.04 }}
          camera={{ fov: 60, near: 0.1, far: 140 }}
        >
          <Inner tex={tex} />
        </ThreeCanvas>
      ) : null}
      <WordSub />
      <PlaceLabel />
      <CtaOverlay />
      <EndCard />
    </AbsoluteFill>
  );
};
