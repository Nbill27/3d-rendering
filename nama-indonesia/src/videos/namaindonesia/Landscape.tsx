// Landscape.tsx - produksi landscape Asal Mula Nama Indonesia (INFOIN AJA).
// Video reguler 1920x1080, 30 fps, frame table LOCKED 8137 frame
// (VO 270.24 dtk + tail CTA 0.99 dtk). 40 shot S01-S40, batas shot dari
// timing subtitle_words.json, detail di STORYBOARD_LANDSCAPE.md.
// Hanya aset manifest: sprite PNG 2D dari public/landscape-assets
// (nama file sama dengan ID aset) dan builder 3D/VFX assetlib3d.
// Pola komposisi diadaptasi dari Phase6 Tan Malaka: sprite PNG plane via
// TextureLoader staticFile, bayangan grounded alpha-tested, shot dibangun
// sekali lalu visibility toggling karena tekstur canvas bersama, subtitle
// satu kata. Diadaptasi landscape: kamera gliding lebar, rule of thirds,
// Earl kiri Logan kanan, subtitle bawah tengah sekitar 86 persen,
// label bab lower-third 4.5 dtk di awal bab, CTA pertanyaan komentar.
// Angka layar hanya 1847, 1850, 1884, 1894, 1928, 1945,
// 28 Oktober 1928, 17 Agustus 1945. Tanpa gambar AI, GLB, ElevenLabs,
// em dash, en dash. Render hanya GitHub Actions, tidak di VM.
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
  makeAsapPelabuhan,
  makeBenderaMerahPutihNI,
  makeBukuBastian,
  makeDebuKertas,
  makeGarisRute,
  makeHurufIndonesia,
  makeJurnalJiaea,
  makeKelapaNI,
  makeKepulauanDiorama,
  makeKepulauanWide,
  makeKilauHuruf,
  makeMejaJurnal1850,
  makePanelPetaKepulauan,
  makePanggungProklamasi1945,
  makePelabuhanHindia,
  makePelabuhanSingapura1850,
  makePelat1847,
  makePelat1884_1894,
  makePerpustakaanBastian,
  makeRuangJurnalSingapura,
  makeRuangKongres1928,
  makeRuangKongresWide,
  makeYearPlateNI,
} from "./assetlib3d";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const LANDSCAPE_FRAMES = 8137;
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

// Manifest 3D/VFX builders by staging key (MANIFEST_3D.json, 25 aset).
const ENV_BUILDERS: Record<string, () => Asset3D> = {
  ruangJurnal: makeRuangJurnalSingapura,
  pelSingapura: makePelabuhanSingapura1850,
  pelHindia: makePelabuhanHindia,
  kepulauan: makeKepulauanDiorama,
  kepulauanWide: makeKepulauanWide,
  panelPeta: makePanelPetaKepulauan,
  kongres: makeRuangKongres1928,
  kongresWide: makeRuangKongresWide,
  panggung: makePanggungProklamasi1945,
  perpus: makePerpustakaanBastian,
  kelapa: makeKelapaNI,
  meja: makeMejaJurnal1850,
  jurnal3d: makeJurnalJiaea,
  buku3d: makeBukuBastian,
  huruf3d: makeHurufIndonesia,
  bendera3d: () => makeBenderaMerahPutihNI(3.8),
  pelat1850_3d: () => makeYearPlateNI("1850", "SINGAPURA"),
  pelat1928_3d: () => makeYearPlateNI("1928", "SUMPAH PEMUDA"),
  pelat1945_3d: () => makeYearPlateNI("1945", "MERDEKA"),
  pelat1847_3d: makePelat1847,
  pelat1884_3d: makePelat1884_1894,
  kilau: () => makeKilauHuruf(1.15),
  debu: () => makeDebuKertas(1.1),
  asap: () => makeAsapPelabuhan(1.0),
  garis: () => makeGarisRute(1.0),
};

// 2D manifest assets used: pixel size and pivot exactly as MANIFEST_2D.json.
const SPRITES: Record<string, { w: number; h: number; pivot: [number, number] }> = {
  CHAR_BASTIAN_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_BASTIAN_WRITE: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_EARL_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_EARL_WRITE: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_LOGAN_POINT: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_LOGAN_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEDAGANG_ASING: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEDAGANG_ASING_2: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEMUDA_1928_2: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEMUDA_1928_3: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEMUDA_1928_ORATOR: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PEMUDA_1928_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PENDUDUK_PULAU: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PENDUDUK_PULAU_2: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PROKLAMATOR_GENERIK: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_SARJANA_BELANDA: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  PROP_BENDERA_MERAH_PUTIH: { w: 980, h: 900, pivot: [0.15, 0.96] },
  PROP_BUKU_BASTIAN: { w: 700, h: 900, pivot: [0.5, 0.5] },
  PROP_DOKUMEN_INDUNESIA_CORET: { w: 980, h: 680, pivot: [0.5, 0.5] },
  PROP_DOKUMEN_MALAYUNESIA: { w: 980, h: 680, pivot: [0.5, 0.5] },
  PROP_HURUF_O: { w: 520, h: 620, pivot: [0.5, 0.5] },
  PROP_HURUF_U: { w: 520, h: 620, pivot: [0.5, 0.5] },
  PROP_INDOS: { w: 760, h: 520, pivot: [0.5, 0.5] },
  PROP_JURNAL_JIAEA: { w: 700, h: 900, pivot: [0.5, 0.5] },
  PROP_KATA_INDONESIA: { w: 1700, h: 560, pivot: [0.5, 0.5] },
  PROP_KATA_INDUNESIA: { w: 1500, h: 460, pivot: [0.5, 0.5] },
  PROP_LABEL_HINDIA: { w: 820, h: 480, pivot: [0.5, 0.08] },
  PROP_LABEL_HINDIA_BELANDA: { w: 1240, h: 480, pivot: [0.5, 0.08] },
  PROP_LABEL_INDIA: { w: 820, h: 480, pivot: [0.5, 0.08] },
  PROP_NESOS: { w: 760, h: 520, pivot: [0.5, 0.5] },
  PROP_PANEL_HINDIA_VS_INDIA: { w: 1500, h: 820, pivot: [0.5, 0.5] },
  PROP_PELAT_17_AGUSTUS_1945: { w: 1420, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_1847: { w: 760, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_1850: { w: 760, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_1884_1894: { w: 1120, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_1928: { w: 760, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_1945: { w: 760, h: 460, pivot: [0.5, 0.5] },
  PROP_PELAT_28_OKTOBER_1928: { w: 1420, h: 460, pivot: [0.5, 0.5] },
  PROP_PENA_BULU: { w: 760, h: 760, pivot: [0.2, 0.88] },
  PROP_PETA_KEPULAUAN_TANPA_NAMA: { w: 1280, h: 860, pivot: [0.5, 0.5] },
  PROP_SURAT_LAPORAN: { w: 980, h: 680, pivot: [0.5, 0.5] },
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

// Frame table LOCKED, generated from STORYBOARD_LANDSCAPE.md shot table.
const SHOTS: ShotSpec[] = [
  { id: "S01", a: 0, b: 175, mid: 87, pal: "interior", camz: 9.6, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.32, rot: 0.0 }, { key: "meja", x: 0, y: 0.0, z: -0.7, s: 0.95, rot: 0.0 }, { key: "debu", x: 2.6, y: 1.6, z: 0.2, s: 0.55, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.35, y: 0.0, z: 0.7, h: 3.35, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 3.35, y: 0.0, z: 0.7, h: 3.35, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.62, z: 0.3, h: 1.18, sway: 0.012 }, { id: "PROP_PELAT_1850", x: 0, y: 2.28, z: 0.3, h: 0.98, sway: 0.012 }] },
  { id: "S02", a: 175, b: 382, mid: 278, pal: "day", camz: 10.4, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.4, s: 1.0, rot: 0.0 }, { key: "garis", x: 0, y: 0.9, z: -1.2, s: 0.9, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.7, y: 0.0, z: 0.7, h: 3.0, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.7, y: 0.0, z: 0.7, h: 3.0, bob: 0.028 }, { id: "PROP_TANDA_TANYA", x: 0, y: 3.45, z: 0.3, h: 1.3, sway: 0.012 }] },
  { id: "S03", a: 382, b: 612, mid: 497, pal: "interior", camz: 9.4, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.32, rot: 0.0 }, { key: "meja", x: 0, y: 0.0, z: -0.8, s: 0.9, rot: 0.0 }, { key: "debu", x: -2.6, y: 1.8, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_WRITE", x: -3.3, y: 0.0, z: 0.7, h: 3.2, bob: 0.028, altId: "CHAR_EARL_STAND" }, { id: "CHAR_LOGAN_POINT", x: 3.3, y: 0.0, z: 0.7, h: 3.2, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: 0, y: 2.95, z: 0.3, h: 1.45, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 0, y: 4.15, z: 0.3, h: 0.85, sway: 0.012 }] },
  { id: "S04", a: 612, b: 846, mid: 729, pal: "day", camz: 10.4, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.4, s: 1.0, rot: 0.0 }, { key: "kelapa", x: -5.6, y: 0.0, z: -2.2, s: 0.72, rot: 0.0 }, { key: "kelapa", x: 5.6, y: 0.0, z: -2.2, s: 0.72, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.1, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 3.1, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "PROP_PETA_KEPULAUAN_TANPA_NAMA", x: 0, y: 3.35, z: 0.3, h: 1.7, sway: 0.012 }] },
  { id: "S05", a: 846, b: 1051, mid: 948, pal: "day", camz: 10.2, glide: 1,
    env: [{ key: "kepulauan", x: 0, y: 0.0, z: -3.1, s: 1.28, rot: 0.0 }, { key: "garis", x: 0, y: 0.9, z: -1.0, s: 0.95, rot: 0.0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING", x: -3.6, y: 0.0, z: 0.7, h: 2.9, bob: 0.028, moveToX: -2.5 }, { id: "CHAR_PEDAGANG_ASING_2", x: 3.6, y: 0.0, z: 0.7, h: 2.9, bob: 0.028, moveToX: 2.5 }, { id: "CHAR_PENDUDUK_PULAU", x: 0, y: 0.0, z: 0.95, h: 2.75, bob: 0.028 }] },
  { id: "S06", a: 1051, b: 1269, mid: 1160, pal: "map", camz: 10.0, glide: -1,
    env: [{ key: "panelPeta", x: 0, y: 0.0, z: -2.3, s: 1.3, rot: 0.0 }, { key: "kepulauanWide", x: 0, y: 0.0, z: -4.6, s: 0.92, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.4, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 3.4, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "PROP_TANDA_TANYA", x: 0, y: 4.0, z: 0.3, h: 0.95, sway: 0.012 }] },
  { id: "S07", a: 1269, b: 1463, mid: 1366, pal: "dusk", camz: 10.4, glide: 1,
    env: [{ key: "pelHindia", x: 0, y: 0.0, z: -3.4, s: 0.98, rot: 0.0 }, { key: "asap", x: -3.4, y: 2.2, z: -2.0, s: 0.8, rot: 0.0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING", x: -3.2, y: 0.0, z: 0.7, h: 3.1, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING_2", x: 3.2, y: 0.0, z: 0.7, h: 3.1, bob: 0.028 }, { id: "PROP_SURAT_LAPORAN", x: 0, y: 3.0, z: 0.3, h: 1.4, sway: 0.012 }] },
  { id: "S08", a: 1463, b: 1686, mid: 1574, pal: "map", camz: 9.8, glide: -1,
    env: [{ key: "panelPeta", x: -1.4, y: 0.0, z: -2.3, s: 1.28, rot: 0.0 }, { key: "debu", x: 3.0, y: 1.7, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING_2", x: 3.4, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "PROP_SURAT_LAPORAN", x: -3.5, y: 1.55, z: 0.7, h: 1.25, sway: 0.012 }, { id: "PROP_LABEL_HINDIA", x: 1.15, y: 4.35, z: 0.3, h: 1.05, sway: 0.012 }] },
  { id: "S09", a: 1686, b: 1895, mid: 1790, pal: "dusk", camz: 10.2, glide: 1,
    env: [{ key: "pelHindia", x: 0, y: 0.0, z: -3.8, s: 0.92, rot: 0.0 }, { key: "asap", x: 3.6, y: 2.3, z: -2.2, s: 0.75, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.7, y: 0.0, z: 0.7, h: 2.8, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING", x: 3.7, y: 0.0, z: 0.7, h: 2.8, bob: 0.028 }, { id: "PROP_PANEL_HINDIA_VS_INDIA", x: 0, y: 2.75, z: 0.3, h: 2.15, sway: 0.012 }, { id: "PROP_LABEL_HINDIA", x: -2.15, y: 4.5, z: 0.3, h: 0.95, sway: 0.012 }, { id: "PROP_LABEL_INDIA", x: 2.15, y: 4.5, z: 0.3, h: 0.95, sway: 0.012 }] },
  { id: "S10", a: 1895, b: 2092, mid: 1993, pal: "dusk", camz: 10.0, glide: -1,
    env: [{ key: "pelHindia", x: 0, y: 0.0, z: -3.5, s: 0.98, rot: 0.0 }, { key: "asap", x: -3.8, y: 2.2, z: -2.0, s: 0.8, rot: 0.0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING", x: -3.4, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING_2", x: 3.4, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "PROP_SURAT_LAPORAN", x: 0, y: 2.8, z: 0.3, h: 1.55, sway: 0.012 }, { id: "PROP_LABEL_HINDIA", x: -1.7, y: 4.45, z: 0.3, h: 0.95, sway: 0.03 }, { id: "PROP_LABEL_INDIA", x: 1.7, y: 4.45, z: 0.3, h: 0.95, sway: 0.03 }] },
  { id: "S11", a: 2092, b: 2300, mid: 2196, pal: "dusk", camz: 10.4, glide: 1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.5, s: 1.0, rot: 0.0 }, { key: "pelHindia", x: 0, y: 0.0, z: -5.4, s: 0.85, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.3, y: 0.0, z: 0.7, h: 3.0, bob: 0.028 }, { id: "CHAR_SARJANA_BELANDA", x: 3.3, y: 0.0, z: 0.7, h: 3.0, bob: 0.028 }, { id: "PROP_LABEL_HINDIA_BELANDA", x: 0, y: 4.35, z: 0.3, h: 1.1, sway: 0.012 }] },
  { id: "S12", a: 2300, b: 2497, mid: 2398, pal: "interior", camz: 9.6, glide: -1,
    env: [{ key: "ruangJurnal", x: 0.6, y: 0.0, z: -2.7, s: 1.28, rot: 0.0 }, { key: "panelPeta", x: 2.9, y: 0.0, z: -2.5, s: 0.72, rot: 0.0 }, { key: "debu", x: -3.0, y: 1.8, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_SARJANA_BELANDA", x: -3.2, y: 0.0, z: 0.7, h: 3.2, bob: 0.028 }, { id: "PROP_JURNAL_JIAEA", x: 1.15, y: 1.7, z: 0.55, h: 1.65, sway: 0.012 }, { id: "PROP_PENA_BULU", x: -0.75, y: 3.15, z: 0.3, h: 1.15, sway: 0.012 }] },
  { id: "S13", a: 2497, b: 2703, mid: 2600, pal: "dawn", camz: 10.4, glide: 1,
    env: [{ key: "pelSingapura", x: 0, y: 0.0, z: -3.4, s: 1.0, rot: 0.0 }, { key: "asap", x: -3.8, y: 2.4, z: -2.0, s: 0.85, rot: 0.0 }, { key: "pelat1847_3d", x: -3.5, y: 0.0, z: -0.5, s: 0.95, rot: 0.12 }],
    spr: [{ id: "CHAR_LOGAN_STAND", x: 3.25, y: 0.0, z: 0.7, h: 3.2, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_PELAT_1847", x: -1.55, y: 3.55, z: 0.3, h: 1.0, sway: 0.012 }] },
  { id: "S14", a: 2703, b: 2923, mid: 2813, pal: "interior", camz: 9.6, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.32, rot: 0.0 }, { key: "meja", x: -0.4, y: 0.0, z: -0.8, s: 0.92, rot: 0.0 }, { key: "jurnal3d", x: 0.55, y: 0.0, z: -0.35, s: 1.15, rot: -0.15 }],
    spr: [{ id: "CHAR_LOGAN_STAND", x: 3.3, y: 0.0, z: 0.7, h: 3.25, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_JURNAL_JIAEA", x: -2.15, y: 2.7, z: 0.3, h: 1.75, sway: 0.012 }] },
  { id: "S15", a: 2923, b: 3139, mid: 3031, pal: "interior", camz: 9.6, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.32, rot: 0.0 }, { key: "meja", x: 0, y: 0.0, z: -0.8, s: 0.92, rot: 0.0 }, { key: "debu", x: 2.7, y: 1.9, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_WRITE", x: -3.3, y: 0.0, z: 0.7, h: 3.25, bob: 0.028, altId: "CHAR_EARL_STAND" }, { id: "CHAR_LOGAN_STAND", x: 3.3, y: 0.0, z: 0.7, h: 3.25, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_PENA_BULU", x: 0, y: 3.35, z: 0.3, h: 1.25, sway: 0.012 }] },
  { id: "S16", a: 3139, b: 3355, mid: 3247, pal: "interior", camz: 9.8, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.32, rot: 0.0 }, { key: "meja", x: 0, y: 0.0, z: -0.9, s: 0.9, rot: 0.0 }, { key: "pelat1850_3d", x: 0, y: 0.0, z: -0.15, s: 1.0, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.45, y: 0.0, z: 0.7, h: 3.15, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 3.45, y: 0.0, z: 0.7, h: 3.15, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: -1.55, y: 3.35, z: 0.3, h: 1.25, sway: 0.012 }, { id: "PROP_DOKUMEN_MALAYUNESIA", x: 1.55, y: 3.35, z: 0.3, h: 1.25, sway: 0.012, fadeIn: [0.55, 0.8] }] },
  { id: "S17", a: 3355, b: 3587, mid: 3471, pal: "interior", camz: 9.6, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.3, rot: 0.0 }, { key: "meja", x: 0.4, y: 0.0, z: -0.9, s: 0.88, rot: 0.0 }, { key: "debu", x: -2.8, y: 1.8, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.35, y: 0.0, z: 0.7, h: 3.2, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 3.55, y: 0.0, z: 0.7, h: 2.75, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDUNESIA", x: -1.35, y: 3.75, z: 0.3, h: 1.0, sway: 0.012 }, { id: "PROP_DOKUMEN_MALAYUNESIA", x: 1.35, y: 2.85, z: 0.3, h: 1.6, sway: 0.012 }] },
  { id: "S18", a: 3587, b: 3812, mid: 3699, pal: "day", camz: 10.4, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.5, s: 1.0, rot: 0.0 }, { key: "garis", x: 0, y: 0.9, z: -1.3, s: 0.85, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.4, y: 0.0, z: 0.7, h: 3.05, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_PENDUDUK_PULAU_2", x: 3.4, y: 0.0, z: 0.7, h: 2.9, bob: 0.028 }, { id: "PROP_KATA_INDUNESIA", x: 0, y: 3.6, z: 0.3, h: 1.1, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 2.15, y: 3.5, z: 0.3, h: 0.9, sway: 0.012 }] },
  { id: "S19", a: 3812, b: 4013, mid: 3912, pal: "interior", camz: 9.6, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.32, rot: 0.0 }, { key: "meja", x: 0, y: 0.0, z: -0.9, s: 0.9, rot: 0.0 }, { key: "debu", x: 0.4, y: 1.5, z: 0.3, s: 0.65, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.4, y: 0.0, z: 0.7, h: 3.1, bob: 0.028, mirror: true, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_POINT", x: 3.35, y: 0.0, z: 0.7, h: 3.3, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: 0, y: 3.15, z: 0.3, h: 1.5, sway: 0.035, moveToY: 2.35, moveU: [0.15, 0.75] }, { id: "PROP_HURUF_U", x: -1.35, y: 2.1, z: 0.3, h: 0.85, sway: 0.012 }] },
  { id: "S20", a: 4013, b: 4180, mid: 4096, pal: "interior", camz: 9.0, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.9, s: 1.28, rot: 0.0 }, { key: "meja", x: -0.3, y: 0.0, z: -1.0, s: 0.85, rot: 0.0 }, { key: "kilau", x: 0.9, y: 2.2, z: 0.1, s: 0.85, rot: 0.0 }],
    spr: [{ id: "CHAR_LOGAN_POINT", x: 3.35, y: 0.0, z: 0.7, h: 3.35, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "CHAR_EARL_STAND", x: -3.7, y: 0.0, z: 0.7, h: 2.7, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "PROP_KATA_INDUNESIA", x: -0.35, y: 3.45, z: 0.3, h: 1.15, sway: 0.012 }, { id: "PROP_HURUF_U", x: -0.35, y: 2.15, z: 0.3, h: 1.15, sway: 0.012, moveToX: -2.3, moveToY: 3.6, moveU: [0.3, 0.85], fadeOut: [0.55, 0.95] }, { id: "PROP_HURUF_O", x: 2.15, y: 1.55, z: 0.3, h: 1.15, sway: 0.012, moveToX: -0.35, moveToY: 2.15, moveU: [0.35, 0.9] }] },
  { id: "S21", a: 4180, b: 4334, mid: 4257, pal: "day", camz: 10.4, glide: 1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.4, s: 1.0, rot: 0.0 }, { key: "garis", x: 0, y: 0.95, z: -1.1, s: 0.95, rot: 0.0 }, { key: "kilau", x: 0, y: 2.9, z: 0.0, s: 0.8, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.3, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "CHAR_LOGAN_POINT", x: 3.35, y: 0.0, z: 0.7, h: 3.1, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_HURUF_O", x: 0, y: 3.55, z: 0.3, h: 1.3, sway: 0.012 }] },
  { id: "S22", a: 4334, b: 4541, mid: 4437, pal: "dawn", camz: 10.2, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.6, s: 0.98, rot: 0.0 }, { key: "huruf3d", x: 0, y: 0.0, z: -0.7, s: 0.95, rot: 0.0 }, { key: "kilau", x: 1.9, y: 2.5, z: 0.1, s: 0.9, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.75, y: 0.0, z: 0.7, h: 2.75, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 3.75, y: 0.0, z: 0.7, h: 2.75, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.7, z: 0.3, h: 1.22, sway: 0.012 }] },
  { id: "S23", a: 4541, b: 4761, mid: 4651, pal: "map", camz: 10.0, glide: 1,
    env: [{ key: "panelPeta", x: 0, y: 0.0, z: -2.6, s: 1.22, rot: 0.0 }, { key: "debu", x: -3.2, y: 1.8, z: 0.2, s: 0.45, rot: 0.0 }],
    spr: [{ id: "PROP_INDOS", x: -2.5, y: 2.55, z: 0.3, h: 1.35, sway: 0.012, moveToX: -1.05 }, { id: "PROP_NESOS", x: 2.5, y: 2.55, z: 0.3, h: 1.35, sway: 0.012, moveToX: 1.05 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 4.0, z: 0.3, h: 1.0, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 3.55, y: 3.7, z: 0.3, h: 0.85, sway: 0.012 }] },
  { id: "S24", a: 4761, b: 4957, mid: 4859, pal: "map", camz: 10.0, glide: -1,
    env: [{ key: "panelPeta", x: 0, y: 0.0, z: -3.0, s: 1.15, rot: 0.0 }, { key: "asap", x: 3.8, y: 2.2, z: -1.8, s: 0.6, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.7, y: 0.0, z: 0.7, h: 2.8, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING", x: 3.7, y: 0.0, z: 0.7, h: 2.8, bob: 0.028 }, { id: "PROP_PANEL_HINDIA_VS_INDIA", x: 0, y: 2.6, z: 0.3, h: 2.0, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 4.15, z: 0.3, h: 0.95, sway: 0.012 }] },
  { id: "S25", a: 4957, b: 5185, mid: 5071, pal: "day", camz: 10.4, glide: 1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.4, s: 1.0, rot: 0.0 }, { key: "garis", x: 0, y: 0.9, z: -1.1, s: 0.9, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.4, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING", x: -1.55, y: 0.0, z: 1.0, h: 2.7, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 3.4, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0.65, y: 3.65, z: 0.3, h: 1.15, sway: 0.012 }] },
  { id: "S26", a: 5185, b: 5370, mid: 5277, pal: "dawn", camz: 10.2, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.6, s: 0.98, rot: 0.0 }, { key: "huruf3d", x: -0.7, y: 0.0, z: -0.8, s: 0.92, rot: 0.0 }, { key: "kilau", x: 2.2, y: 2.6, z: 0.1, s: 0.85, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: 3.35, y: 0.0, z: 0.7, h: 3.15, bob: 0.028 }, { id: "PROP_BENDERA_MERAH_PUTIH", x: -3.9, y: 0, z: 0.55, h: 2.5, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 0.4, y: 3.8, z: 0.3, h: 1.12, sway: 0.012 }] },
  { id: "S27", a: 5370, b: 5576, mid: 5473, pal: "library", camz: 10.0, glide: 1,
    env: [{ key: "perpus", x: 0, y: 0.0, z: -2.9, s: 1.22, rot: 0.0 }, { key: "debu", x: 3.0, y: 1.8, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_SARJANA_BELANDA", x: -3.25, y: 0.0, z: 0.7, h: 3.25, bob: 0.028 }, { id: "PROP_LABEL_HINDIA_BELANDA", x: 1.7, y: 4.45, z: 0.3, h: 1.0, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 1.7, y: 2.85, z: 0.3, h: 0.95, sway: 0.012, fadeIn: [0.2, 0.6] }, { id: "PROP_BUKU_BASTIAN", x: 3.65, y: 1.45, z: 0.6, h: 1.5, sway: 0.012 }] },
  { id: "S28", a: 5576, b: 5737, mid: 5656, pal: "library", camz: 9.8, glide: -1,
    env: [{ key: "perpus", x: 0, y: 0.0, z: -2.9, s: 1.22, rot: 0.0 }, { key: "buku3d", x: 0.75, y: 0.0, z: -0.35, s: 1.2, rot: -0.18 }, { key: "debu", x: -3.0, y: 1.9, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_BASTIAN_STAND", x: -2.9, y: 0.0, z: 0.7, h: 3.3, bob: 0.028, altId: "CHAR_BASTIAN_WRITE" }, { id: "PROP_KATA_INDONESIA", x: 1.85, y: 3.65, z: 0.3, h: 1.08, sway: 0.012 }] },
  { id: "S29", a: 5737, b: 5972, mid: 5854, pal: "library", camz: 10.0, glide: 1,
    env: [{ key: "perpus", x: 0, y: 0.0, z: -2.9, s: 1.22, rot: 0.0 }, { key: "pelat1884_3d", x: 2.9, y: 0.0, z: -0.3, s: 0.95, rot: -0.12 }],
    spr: [{ id: "CHAR_BASTIAN_WRITE", x: -3.3, y: 0.0, z: 0.7, h: 3.2, bob: 0.028, altId: "CHAR_BASTIAN_STAND" }, { id: "PROP_PELAT_1884_1894", x: 0.15, y: 3.8, z: 0.3, h: 1.05, sway: 0.012 }, { id: "PROP_BUKU_BASTIAN", x: 1.15, y: 1.85, z: 0.5, h: 1.85, sway: 0.012 }] },
  { id: "S30", a: 5972, b: 6143, mid: 6057, pal: "library", camz: 10.0, glide: -1,
    env: [{ key: "panelPeta", x: 0, y: 0.0, z: -2.5, s: 1.25, rot: 0.0 }, { key: "buku3d", x: -2.9, y: 0.0, z: -0.2, s: 1.05, rot: 0.2 }, { key: "debu", x: 2.8, y: 1.7, z: 0.2, s: 0.55, rot: 0.0 }],
    spr: [{ id: "CHAR_SARJANA_BELANDA", x: 3.5, y: 0.0, z: 0.7, h: 2.85, bob: 0.028 }, { id: "PROP_BUKU_BASTIAN", x: 2.15, y: 1.6, z: 0.6, h: 1.55, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 4.05, z: 0.3, h: 1.0, sway: 0.012 }] },
  { id: "S31", a: 6143, b: 6379, mid: 6261, pal: "congress", camz: 10.2, glide: 1,
    env: [{ key: "kongresWide", x: 0, y: 0.0, z: -2.9, s: 1.14, rot: 0.0 }, { key: "debu", x: -3.1, y: 1.8, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_STAND", x: -3.3, y: 0.0, z: 0.7, h: 3.05, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "CHAR_PEMUDA_1928_2", x: 0, y: 0.0, z: 0.9, h: 3.1, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_3", x: 3.3, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.95, z: 0.3, h: 1.02, sway: 0.012 }] },
  { id: "S32", a: 6379, b: 6573, mid: 6476, pal: "congress", camz: 10.2, glide: -1,
    env: [{ key: "kongresWide", x: 0, y: 0.0, z: -2.9, s: 1.14, rot: 0.0 }, { key: "pelat1928_3d", x: 3.35, y: 0.0, z: -0.35, s: 0.92, rot: -0.12 }],
    spr: [{ id: "CHAR_PEMUDA_1928_STAND", x: -3.35, y: 0.0, z: 0.7, h: 2.95, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "CHAR_PEMUDA_1928_ORATOR", x: 0, y: 0.0, z: 0.95, h: 3.3, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PEMUDA_1928_2", x: 3.35, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "PROP_PELAT_28_OKTOBER_1928", x: 0, y: 4.0, z: 0.3, h: 1.02, sway: 0.012 }, { id: "PROP_PELAT_1928", x: -3.35, y: 1.35, z: 0.75, h: 0.9, sway: 0.012 }] },
  { id: "S33", a: 6573, b: 6769, mid: 6671, pal: "congress", camz: 10.0, glide: 1,
    env: [{ key: "kongres", x: 0, y: 0.0, z: -2.8, s: 1.3, rot: 0.0 }, { key: "debu", x: 3.0, y: 1.9, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_ORATOR", x: -3.35, y: 0.0, z: 0.7, h: 3.05, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PEMUDA_1928_2", x: 0, y: 0.0, z: 0.95, h: 3.3, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_3", x: 3.35, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 4.0, z: 0.3, h: 1.05, sway: 0.012 }] },
  { id: "S34", a: 6769, b: 6971, mid: 6870, pal: "congress", camz: 10.2, glide: -1,
    env: [{ key: "kongresWide", x: 0, y: 0.0, z: -3.0, s: 1.12, rot: 0.0 }, { key: "bendera3d", x: 4.35, y: 0.0, z: -1.3, s: 0.92, rot: 0.0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_STAND", x: -3.35, y: 0.0, z: 0.7, h: 3.05, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "CHAR_PEMUDA_1928_ORATOR", x: -0.4, y: 0.0, z: 0.95, h: 3.3, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PEMUDA_1928_2", x: 2.55, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "PROP_BENDERA_MERAH_PUTIH", x: -4.35, y: 0, z: 0.5, h: 2.4, sway: 0.012 }] },
  { id: "S35", a: 6971, b: 7192, mid: 7081, pal: "merdeka", camz: 10.2, glide: 1,
    env: [{ key: "panggung", x: 0, y: 0.0, z: -3.0, s: 1.16, rot: 0.0 }, { key: "bendera3d", x: -4.3, y: 0.0, z: -1.2, s: 1.0, rot: 0.0 }, { key: "pelat1945_3d", x: 3.4, y: 0.0, z: -0.35, s: 0.92, rot: -0.12 }],
    spr: [{ id: "CHAR_PROKLAMATOR_GENERIK", x: 0, y: 0.0, z: 0.95, h: 3.35, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_STAND", x: 3.35, y: 0.0, z: 0.7, h: 2.85, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "PROP_PELAT_17_AGUSTUS_1945", x: 0, y: 4.05, z: 0.3, h: 1.02, sway: 0.012 }] },
  { id: "S36", a: 7192, b: 7351, mid: 7271, pal: "dawn", camz: 10.4, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.5, s: 1.0, rot: 0.0 }, { key: "bendera3d", x: -2.6, y: 0.0, z: -0.9, s: 1.12, rot: 0.0 }, { key: "kilau", x: 2.4, y: 2.7, z: 0.1, s: 0.8, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -4.0, y: 0.0, z: 0.7, h: 2.8, bob: 0.028 }, { id: "CHAR_PROKLAMATOR_GENERIK", x: 3.35, y: 0.0, z: 0.7, h: 3.15, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0.55, y: 3.8, z: 0.3, h: 1.15, sway: 0.012 }, { id: "PROP_PELAT_1945", x: 1.55, y: 1.5, z: 0.7, h: 0.95, sway: 0.012 }] },
  { id: "S37", a: 7351, b: 7508, mid: 7429, pal: "interior", camz: 9.6, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0.0, z: -2.7, s: 1.3, rot: 0.0 }, { key: "meja", x: 0, y: 0.0, z: -0.9, s: 0.9, rot: 0.0 }, { key: "debu", x: 2.7, y: 1.8, z: 0.2, s: 0.5, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -3.35, y: 0.0, z: 0.7, h: 3.15, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 3.35, y: 0.0, z: 0.7, h: 3.15, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_TANDA_TANYA", x: 0, y: 3.65, z: 0.3, h: 1.25, sway: 0.012 }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: 0, y: 2.15, z: 0.3, h: 1.3, sway: 0.012 }] },
  { id: "S38", a: 7508, b: 7699, mid: 7603, pal: "day", camz: 10.4, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.5, s: 1.0, rot: 0.0 }, { key: "garis", x: 0, y: 0.9, z: -1.2, s: 0.9, rot: 0.0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -4.15, y: 0.0, z: 0.7, h: 2.6, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 4.15, y: 0.0, z: 0.7, h: 2.6, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "CHAR_PENDUDUK_PULAU", x: -1.7, y: 0.0, z: 0.9, h: 3.05, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_STAND", x: 1.7, y: 0.0, z: 0.9, h: 3.05, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.8, z: 0.3, h: 1.12, sway: 0.012 }] },
  { id: "S39", a: 7699, b: 7918, mid: 7808, pal: "dawn", camz: 10.4, glide: 1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.5, s: 1.0, rot: 0.0 }, { key: "kilau", x: -2.5, y: 2.7, z: 0.1, s: 0.8, rot: 0.0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_ORATOR", x: -3.35, y: 0.0, z: 0.7, h: 3.1, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PROKLAMATOR_GENERIK", x: 0, y: 0.0, z: 0.95, h: 3.25, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 3.35, y: 0.0, z: 0.7, h: 3.0, bob: 0.028 }, { id: "PROP_BENDERA_MERAH_PUTIH", x: -4.4, y: 0, z: 0.5, h: 2.45, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 0.5, y: 3.95, z: 0.3, h: 1.1, sway: 0.012 }] },
  { id: "S40", a: 7918, b: 8137, mid: 8027, pal: "dawn", camz: 10.2, glide: -1,
    env: [{ key: "kepulauanWide", x: 0, y: 0.0, z: -3.7, s: 0.98, rot: 0.0 }, { key: "huruf3d", x: 0, y: 0.0, z: -1.0, s: 0.92, rot: 0.0 }, { key: "bendera3d", x: -4.35, y: 0.0, z: -1.1, s: 1.02, rot: 0.0 }, { key: "kilau", x: 2.3, y: 2.8, z: 0.1, s: 0.85, rot: 0.0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.15, y: 0.0, z: 0.7, h: 2.95, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_2", x: 3.3, y: 0.0, z: 0.7, h: 3.05, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.95, z: 0.3, h: 1.2, sway: 0.012 }] },
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glideEase = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// Chapter label windows [start frame, end frame, text], 135 frame each,
// timed from the first narration word of the chapter.
const LABELS: Array<[number, number, string]> = [
  [0, 135, "SINGAPURA 1850"],
  [612, 747, "KEPULAUAN TANPA SATU NAMA"],
  [1686, 1821, "HINDIA YANG MEMBINGUNGKAN"],
  [2639, 2774, "EARL DAN LOGAN"],
  [4421, 4556, "ARTI INDOS DAN NESOS"],
  [5370, 5505, "BASTIAN MENYEBARKAN NAMA"],
  [6283, 6418, "PEMUDA 1928 DAN 1945"],
  [7351, 7486, "NAMA DARI LUAR, MAKNA DARI KITA"],
];

type Palette = {
  bg: string; ground: string; hemiSky: string; hemiGround: string;
  hemi: number; key: string; keyI: number; rim: string; rimI: number;
};
const PALETTES: Record<string, Palette> = {
  dawn: { bg: "#E8D9BE", ground: "#7A6A4E", hemiSky: "#FFF0D8", hemiGround: "#6A5A44", hemi: 1.1, key: "#FFE0B0", keyI: 2.35, rim: "#FFC080", rimI: 1.0 },
  day: { bg: "#BFE0EE", ground: "#7A8A4E", hemiSky: "#EAF6FF", hemiGround: "#6A7A4A", hemi: 1.2, key: "#FFF1D8", keyI: 2.5, rim: "#FFE8B0", rimI: 0.9 },
  dusk: { bg: "#F2C894", ground: "#7A5E3E", hemiSky: "#FFE8C0", hemiGround: "#5A4630", hemi: 1.1, key: "#FFC890", keyI: 2.35, rim: "#FF9A50", rimI: 1.15 },
  interior: { bg: "#4A3826", ground: "#5A4030", hemiSky: "#FFE2B8", hemiGround: "#3A2A1C", hemi: 1.15, key: "#FFD9A8", keyI: 2.2, rim: "#FFB060", rimI: 1.1 },
  library: { bg: "#3E2E20", ground: "#54402C", hemiSky: "#FFE2B8", hemiGround: "#33261A", hemi: 1.12, key: "#FFD9A8", keyI: 2.2, rim: "#FFB060", rimI: 1.05 },
  map: { bg: "#2E4A56", ground: "#5A4030", hemiSky: "#D8ECF4", hemiGround: "#3A2E22", hemi: 1.15, key: "#FFE8C0", keyI: 2.3, rim: "#8AC8E0", rimI: 0.8 },
  congress: { bg: "#E4D3AC", ground: "#6E5A3E", hemiSky: "#FFF0D8", hemiGround: "#5A4A34", hemi: 1.12, key: "#FFE4B8", keyI: 2.4, rim: "#FFC080", rimI: 1.0 },
  merdeka: { bg: "#DCEBC8", ground: "#75854C", hemiSky: "#FFF4DC", hemiGround: "#5E6A42", hemi: 1.18, key: "#FFF1D8", keyI: 2.5, rim: "#FFE8B0", rimI: 0.95 },
};

type Updater = (frame: number, u: number, t: number, camPos: THREE.Vector3) => void;
type BuiltShot = { group: THREE.Group; palette: Palette; update: Updater };

class ShotBuilder {
  group = new THREE.Group();
  updaters: Updater[] = [];
  constructor(private tex: TexMap, palette: Palette) {
    // Backdrop and ground are staging infrastructure so the manifest
    // environments sit in a lit wide diorama instead of floating in void.
    const backdrop = new THREE.Mesh(
      new THREE.CylinderGeometry(36, 36, 42, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: palette.bg, side: THREE.BackSide, fog: false }),
    );
    backdrop.position.y = 13;
    this.group.add(backdrop);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(34, 48),
      new THREE.MeshStandardMaterial({ color: palette.ground, roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    this.group.add(ground);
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
      emissiveIntensity: 0.16,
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
  const b = new ShotBuilder(tex, palette);
  for (const e of shot.env) b.add3(e);
  for (const s of shot.spr) b.sprite(s, shot.mid);
  if (shot.pal === "interior" || shot.pal === "library") {
    b.pointLight([2.2, 2.6, 2.2], "#FFC080", 16);
    b.pointLight([-2.6, 2.2, 1.6], "#FFB060", 11);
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
  // Wide gliding camera: sweeps across the diorama, direction alternates
  // per shot, slight push in. Target low so feet sit above the subtitle
  // zone at about 86 percent and plates stay whole in the safe zone.
  const gx = shot.glide * lerp(-1.05, 1.05, glideEase(u));
  const camPos = new THREE.Vector3(gx, lerp(3.05, 2.85, glideEase(u)), shot.camz - 0.55 * glideEase(u));
  const target = new THREE.Vector3(gx * 0.35, 1.52, -0.8);
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 38;
  cam.position.copy(camPos);
  cam.lookAt(target);
  cam.updateProjectionMatrix();
  scene.background = new THREE.Color(built.palette.bg);
  scene.fog = new THREE.Fog(built.palette.bg, 18, 44);
  built.update(frame, u, t, camPos);
  return (
    <>
      {[...shotCache.entries()].map(([id, b]) => (
        <primitive key={id} object={b.group} />
      ))}
    </>
  );
};

const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = SUBTITLE_WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  const size = Math.min(76, Math.floor(1100 / (Math.max(word.length, 1) * 0.62)));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 925, pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", maxWidth: 1500, padding: "0 16px", whiteSpace: "nowrap",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: 1,
        WebkitTextStroke: "5px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "6px 6px 0 #0B0B0B",
      }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};

const ChapterLabel: React.FC = () => {
  const f = useCurrentFrame();
  const lab = LABELS.find(([a, b]) => f >= a && f < b);
  if (!lab) return null;
  const opacity = Math.min(clamp01((f - lab[0]) / 12), clamp01((lab[1] - f) / 12));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        position: "absolute", left: 64, bottom: 168, opacity,
        background: "rgba(26, 18, 10, 0.78)", borderLeft: "8px solid #E8B83A",
        padding: "14px 26px 14px 22px",
        color: "#F6F1E2", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 3, whiteSpace: "nowrap",
      }}>
        {lab[2]}
      </div>
    </AbsoluteFill>
  );
};

const CtaOverlay: React.FC = () => {
  const f = useCurrentFrame();
  // Comment question fades in before it is spoken and holds through the tail.
  if (f < 7980) return null;
  const opacity = clamp01((f - 7980) / 24);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11 }}>
      <div style={{
        position: "absolute", top: 688, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 58, lineHeight: 1.25, padding: "0 160px", opacity,
        WebkitTextStroke: "5px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "6px 6px 0 #0B0B0B",
      }}>
        Menurutmu, nama Indonesia ini cocok, atau mending ganti?
      </div>
    </AbsoluteFill>
  );
};

export const NamaIndonesiaLandscape: React.FC = () => {
  const [tex, setTex] = useState<TexMap | null>(null);
  const [handle] = useState(() => delayRender("Loading landscape manifest PNG assets and Poppins font"));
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
          width={1920}
          height={1080}
          shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.04 }}
          camera={{ fov: 38, near: 0.1, far: 140 }}
        >
          <Inner tex={tex} />
        </ThreeCanvas>
      ) : null}
      <WordSub />
      <ChapterLabel />
      <CtaOverlay />
    </AbsoluteFill>
  );
};
