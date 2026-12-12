// Landscape.tsx - produksi landscape Asal Mula Nama Indonesia (INFOIN AJA).
// Rev3 staging 2026-12-12 (arahan wowo: rasa ruangan rev2 bagus, tapi
// beberapa shot karakter berdiri di atas air): shot kepulauan diberi
// daratan pijakan pantai nyata (makePijakanPantai) di bawah kaki semua
// karakter, laut ditarik ke belakang garis pantai, S05 garis rute
// diturunkan ke permukaan laut latar sehingga tidak ada pita air
// memotong badan, poligon peta dinding digambar ulang dan terverifikasi
// raster lokal, kerumunan S35 berbadan berpeci dan bola warna diganti
// pagar tanaman, serpihan kertas dijauhkan dari zona wajah ke tengah
// ruangan lebih rendah dan kecil, banner perpustakaan S27 generik
// PERPUSTAKAAN saat sarjana Belanda tampil (S28/S29 Bastian tetap).
// Kamera, fov, glide, frame table, mid frame, subtitle tidak berubah.
// Rev2 staging 2026-12-12 (arahan wowo: kamera terasa di dalam ruangan,
// bukan studio syuting): fov 44, camz 7.4-7.8, kamera rendah y 2.42-2.32
// target y 1.64, glide sempit plus minus 0.34. ShotBuilder shell
// anti-studio: interior/library/congress/map dibingkai kusen pintu atau
// tepi rak buku dekat kamera, lampu gantung sudut, balok langit-langit
// sudut atas, dinding samping dan karpet lantai; outdoor tanah
// bertekstur sampai bawah kamera, foreground tepi frame (palma, pagar,
// semak, peti dan barrel pelabuhan), horizon pohon dan bukit, awan dan
// burung bergerak. Cacat rev1 diperbaiki: papan INDONESIA tidak lagi
// tertutup kepala S31/S33/S38/S39, tanggal S32/S35 terbaca, balok huruf
// foreground utuh S22/S26/S40, badan S05 tidak terpotong platform,
// jurnal dobel S14 disisakan satu, tumpukan papan S24/S27/S28 dipisah,
// ikon tanya S03/S18 dan label S07/S09 tidak kepotong, S23 panel dekat
// plus meja foreground. Env interior diasumsikan ruangan tertutup penuh
// dari assetlib3d (dinding belakang lebar, dinding samping memanjang ke
// kamera, lantai sampai bawah kamera); staging env ditarik dekat dan
// dibesarkan secukupnya tanpa menutup karakter. Frame table 8137 dan
// subtitle 692 kata tidak berubah, Earl kiri Logan kanan tetap.
// Video reguler 1920x1080, 30 fps, frame table LOCKED 8137 frame
// (VO 270.24 dtk + tail CTA 0.99 dtk). 40 shot S01-S40, batas shot dari
// timing subtitle_words.json, detail di STORYBOARD_LANDSCAPE.md.
// Hanya aset manifest: sprite PNG 2D dari public/landscape-assets
// (nama file sama dengan ID aset) dan builder 3D/VFX assetlib3d.
// Shell ruangan dan foreground adalah staging infrastructure seperti
// backdrop lama, bukan aset manifest baru.
// Pola komposisi diadaptasi dari Phase6 Tan Malaka: sprite PNG plane via
// TextureLoader staticFile, bayangan grounded alpha-tested, shot dibangun
// sekali lalu visibility toggling karena tekstur canvas bersama, subtitle
// satu kata. Diadaptasi landscape: kamera gliding lebar di dalam ruang,
// rule of thirds, Earl kiri Logan kanan, subtitle bawah tengah sekitar
// 86 persen, label bab lower-third 4.5 dtk di awal bab, CTA pertanyaan
// komentar di atas balok huruf. Angka layar hanya 1847, 1850, 1884,
// 1894, 1928, 1945, 28 Oktober 1928, 17 Agustus 1945. Tanpa gambar AI,
// GLB, ElevenLabs, em dash, en dash. Render hanya GitHub Actions.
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
  makePijakanPantai,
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
  perpus: () => makePerpustakaanBastian("BASTIAN"),
  perpusUmum: () => makePerpustakaanBastian("PERPUSTAKAAN"),
  pijakan: makePijakanPantai,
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
  { id: "S01", a: 0, b: 175, mid: 87, pal: "interior", camz: 7.55, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.35, s: 0.98, rot: 0 }, { key: "debu", x: 0.91, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.62, z: 0.45, h: 1.15, sway: 0.012 }, { id: "PROP_PELAT_1850", x: 0, y: 2.32, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S02", a: 175, b: 382, mid: 278, pal: "day", camz: 7.7, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "kelapa", x: -4.35, y: 0, z: -1.4, s: 0.9, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.35, y: 0, z: 0.95, h: 3.6, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.35, y: 0, z: 0.95, h: 3.6, bob: 0.028 }, { id: "PROP_TANDA_TANYA", x: 0, y: 3.6, z: 0.45, h: 1.3, sway: 0.012 }] },
  { id: "S03", a: 382, b: 612, mid: 497, pal: "interior", camz: 7.55, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.45, s: 0.92, rot: 0 }, { key: "debu", x: -0.91, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_WRITE", x: -2.85, y: 0, z: 0.95, h: 3.4, bob: 0.028, altId: "CHAR_EARL_STAND" }, { id: "CHAR_LOGAN_POINT", x: 2.85, y: 0, z: 0.95, h: 3.4, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: -0.25, y: 3.0, z: 0.45, h: 1.45, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 1.6, y: 3.84, z: 0.45, h: 0.85, sway: 0.012 }] },
  { id: "S04", a: 612, b: 846, mid: 729, pal: "day", camz: 7.7, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "kelapa", x: -4.35, y: 0, z: -1.4, s: 0.9, rot: 0 }, { key: "kelapa", x: 4.35, y: 0, z: -1.4, s: 0.9, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.5, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.5, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "PROP_PETA_KEPULAUAN_TANPA_NAMA", x: 0, y: 3.05, z: 0.45, h: 2.05, sway: 0.012 }] },
  { id: "S05", a: 846, b: 1051, mid: 948, pal: "day", camz: 7.7, glide: 1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauan", x: 0, y: 0, z: -3.35, s: 1.28, rot: 0 }, { key: "garis", x: 0, y: 0, z: -1.15, s: 0.85, rot: 0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING", x: -2.75, y: 0, z: 0.95, h: 3.5, bob: 0.028, moveToX: -1.9 }, { id: "CHAR_PEDAGANG_ASING_2", x: 2.75, y: 0, z: 0.95, h: 3.5, bob: 0.028, moveToX: 1.9 }, { id: "CHAR_PENDUDUK_PULAU", x: 0, y: 0, z: 1.05, h: 3.35, bob: 0.028 }] },
  { id: "S06", a: 1051, b: 1269, mid: 1160, pal: "map", camz: 7.5, glide: -1,
    env: [{ key: "panelPeta", x: 0, y: 0, z: -1.95, s: 1.3, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.5, s: 1.02, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "PROP_TANDA_TANYA", x: 0, y: 3.72, z: 0.45, h: 1.0, sway: 0.012 }] },
  { id: "S07", a: 1269, b: 1463, mid: 1366, pal: "dusk", camz: 7.65, glide: 1,
    env: [{ key: "pelHindia", x: 0.1, y: 0, z: -2.9, s: 0.92, rot: 0 }, { key: "asap", x: -2.99, y: 2.2, z: -1.75, s: 0.8, rot: 0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING", x: -2.55, y: 0, z: 0.95, h: 3.7, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING_2", x: 2.55, y: 0, z: 0.95, h: 3.7, bob: 0.028 }, { id: "PROP_SURAT_LAPORAN", x: 0, y: 3.3, z: 0.45, h: 1.55, sway: 0.012 }] },
  { id: "S08", a: 1463, b: 1686, mid: 1574, pal: "map", camz: 7.5, glide: -1,
    env: [{ key: "panelPeta", x: -0.95, y: 0, z: -1.95, s: 1.3, rot: 0 }, { key: "debu", x: 1.00, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING_2", x: 2.6, y: 0, z: 0.95, h: 3.65, bob: 0.028 }, { id: "PROP_SURAT_LAPORAN", x: -2.75, y: 1.95, z: 0.8, h: 1.4, sway: 0.012 }, { id: "PROP_LABEL_HINDIA", x: 1.15, y: 4.1, z: 0.7, h: 1.0, sway: 0.012 }] },
  { id: "S09", a: 1686, b: 1895, mid: 1790, pal: "dusk", camz: 7.65, glide: 1,
    env: [{ key: "pelHindia", x: 0.1, y: 0, z: -2.9, s: 0.92, rot: 0 }, { key: "asap", x: 3.17, y: 2.3, z: -1.95, s: 0.75, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.85, y: 0, z: 0.95, h: 3.4, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING", x: 2.85, y: 0, z: 0.95, h: 3.4, bob: 0.028 }, { id: "PROP_PANEL_HINDIA_VS_INDIA", x: 0, y: 2.5, z: 0.45, h: 2.15, sway: 0.012 }, { id: "PROP_LABEL_HINDIA", x: -1.8, y: 4.17, z: 0.85, h: 0.9, sway: 0.012 }, { id: "PROP_LABEL_INDIA", x: 1.8, y: 4.17, z: 0.85, h: 0.9, sway: 0.012 }] },
  { id: "S10", a: 1895, b: 2092, mid: 1993, pal: "dusk", camz: 7.65, glide: -1,
    env: [{ key: "pelHindia", x: 0.1, y: 0, z: -2.9, s: 0.92, rot: 0 }, { key: "asap", x: -3.34, y: 2.2, z: -1.75, s: 0.8, rot: 0 }],
    spr: [{ id: "CHAR_PEDAGANG_ASING", x: -2.62, y: 0, z: 0.95, h: 3.48, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING_2", x: 2.62, y: 0, z: 0.95, h: 3.48, bob: 0.028 }, { id: "PROP_SURAT_LAPORAN", x: 0, y: 3.05, z: 0.45, h: 1.65, sway: 0.012 }, { id: "PROP_LABEL_HINDIA", x: -1.75, y: 4.17, z: 0.85, h: 0.9, sway: 0.03 }, { id: "PROP_LABEL_INDIA", x: 1.75, y: 4.17, z: 0.85, h: 0.9, sway: 0.03 }] },
  { id: "S11", a: 2092, b: 2300, mid: 2196, pal: "dusk", camz: 7.7, glide: 1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "pelHindia", x: 1.7, y: 0, z: -5.6, s: 0.78, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.55, y: 0, z: 0.95, h: 3.6, bob: 0.028 }, { id: "CHAR_SARJANA_BELANDA", x: 2.55, y: 0, z: 0.95, h: 3.6, bob: 0.028 }, { id: "PROP_LABEL_HINDIA_BELANDA", x: 0, y: 4.08, z: 0.45, h: 1.1, sway: 0.012 }] },
  { id: "S12", a: 2300, b: 2497, mid: 2398, pal: "interior", camz: 7.45, glide: -1,
    env: [{ key: "ruangJurnal", x: 0.4, y: 0, z: -2.15, s: 1.44, rot: 0 }, { key: "debu", x: -1.00, y: 1.35, z: -0.35, s: 0.46, rot: 0 }, { key: "jurnal3d", x: 1.55, y: 0, z: -0.15, s: 1.5, rot: -0.12 }],
    spr: [{ id: "CHAR_SARJANA_BELANDA", x: -2.55, y: 0, z: 0.95, h: 3.75, bob: 0.028 }, { id: "PROP_PENA_BULU", x: -0.55, y: 2.9, z: 0.45, h: 1.2, sway: 0.012 }] },
  { id: "S13", a: 2497, b: 2703, mid: 2600, pal: "dawn", camz: 7.6, glide: 1,
    env: [{ key: "pelSingapura", x: 0.1, y: 0, z: -2.9, s: 0.94, rot: 0 }, { key: "asap", x: -3.34, y: 2.4, z: -1.75, s: 0.85, rot: 0 }],
    spr: [{ id: "CHAR_LOGAN_STAND", x: 2.55, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_PELAT_1847", x: -1.9, y: 3.6, z: 0.45, h: 1.1, sway: 0.012 }] },
  { id: "S14", a: 2703, b: 2923, mid: 2813, pal: "interior", camz: 7.45, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: -0.65, y: 0, z: -0.5, s: 1.05, rot: 0 }, { key: "debu", x: 0.46, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_LOGAN_STAND", x: 2.55, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_PENA_BULU", x: -1.75, y: 2.95, z: 0.45, h: 1.15, sway: 0.012 }] },
  { id: "S15", a: 2923, b: 3139, mid: 3031, pal: "interior", camz: 7.45, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.5, s: 1.05, rot: 0 }, { key: "debu", x: 0.90, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_WRITE", x: -2.55, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_EARL_STAND" }, { id: "CHAR_LOGAN_STAND", x: 2.55, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_PENA_BULU", x: 0, y: 2.9, z: 0.45, h: 1.25, sway: 0.012 }] },
  { id: "S16", a: 3139, b: 3355, mid: 3247, pal: "interior", camz: 7.75, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.25, s: 1.4, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.55, s: 0.92, rot: 0 }, { key: "pelat1850_3d", x: 0, y: 0, z: 0.1, s: 1.02, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.88, y: 0, z: 0.95, h: 3.4, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 2.88, y: 0, z: 0.95, h: 3.4, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: -1.4, y: 3.62, z: 0.45, h: 1.22, sway: 0.012 }, { id: "PROP_DOKUMEN_MALAYUNESIA", x: 1.4, y: 3.62, z: 0.45, h: 1.22, sway: 0.012, fadeIn: [0.55, 0.8] }] },
  { id: "S17", a: 3355, b: 3587, mid: 3471, pal: "interior", camz: 7.6, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: 0.35, y: 0, z: -0.55, s: 0.92, rot: 0 }, { key: "debu", x: -0.98, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.88, y: 0, z: 0.95, h: 3.4, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 2.92, y: 0, z: 0.95, h: 3.18, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDUNESIA", x: -1.0, y: 3.62, z: 0.45, h: 0.88, sway: 0.012 }, { id: "PROP_DOKUMEN_MALAYUNESIA", x: 1.35, y: 2.85, z: 0.45, h: 1.6, sway: 0.012 }] },
  { id: "S18", a: 3587, b: 3812, mid: 3699, pal: "day", camz: 7.7, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "debu", x: 1.05, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.6, y: 0, z: 0.95, h: 3.65, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.6, y: 0, z: 0.95, h: 3.5, bob: 0.028 }, { id: "PROP_KATA_INDUNESIA", x: -0.25, y: 3.62, z: 0.45, h: 1.2, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 2.72, y: 3.89, z: 0.45, h: 0.88, sway: 0.012 }] },
  { id: "S19", a: 3812, b: 4013, mid: 3912, pal: "interior", camz: 7.45, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.5, s: 1.05, rot: 0 }, { key: "debu", x: 0.13, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.6, y: 0, z: 0.95, h: 3.7, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_POINT", x: 2.58, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: 0, y: 3.35, z: 0.45, h: 1.5, sway: 0.035, moveToY: 2.7, moveU: [0.15, 0.75] }, { id: "PROP_HURUF_U", x: -1.6, y: 2.3, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S20", a: 4013, b: 4180, mid: 4096, pal: "interior", camz: 7.4, glide: -1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: -0.2, y: 0, z: -0.5, s: 1.05, rot: 0 }, { key: "kilau", x: -0.4, y: 1.5, z: 0.05, s: 0.92, rot: 0 }],
    spr: [{ id: "CHAR_LOGAN_POINT", x: 2.58, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "CHAR_EARL_STAND", x: -2.85, y: 0, z: 0.95, h: 3.3, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "PROP_KATA_INDUNESIA", x: -0.4, y: 3.62, z: 0.45, h: 1.15, sway: 0.012 }, { id: "PROP_HURUF_U", x: -0.4, y: 2.35, z: 0.45, h: 1.2, sway: 0.012, moveToX: -2.25, moveToY: 3.65, moveU: [0.3, 0.85], fadeOut: [0.55, 0.95] }, { id: "PROP_HURUF_O", x: 1.85, y: 1.75, z: 0.45, h: 1.2, sway: 0.012, moveToX: -0.4, moveToY: 2.35, moveU: [0.35, 0.9] }] },
  { id: "S21", a: 4180, b: 4334, mid: 4257, pal: "day", camz: 7.7, glide: 1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "kilau", x: 0, y: 2.6, z: 0, s: 1.02, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.55, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "CHAR_LOGAN_POINT", x: 2.6, y: 0, z: 0.95, h: 3.7, bob: 0.028, altId: "CHAR_LOGAN_STAND" }, { id: "PROP_HURUF_O", x: 0, y: 3.62, z: 0.45, h: 1.4, sway: 0.012 }] },
  { id: "S22", a: 4334, b: 4541, mid: 4437, pal: "dawn", camz: 7.65, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.1, s: 1.06, rot: 0 }, { key: "huruf3d", x: 0, y: 0, z: 1.12, s: 0.85, rot: 0 }, { key: "kilau", x: 1.7, y: 2.4, z: 0.05, s: 0.9, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.9, y: 0, z: 0.95, h: 3.45, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 2.9, y: 0, z: 0.95, h: 3.45, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.8, z: 0.45, h: 1.05, sway: 0.012 }] },
  { id: "S23", a: 4541, b: 4761, mid: 4651, pal: "map", camz: 7.45, glide: 1,
    env: [{ key: "panelPeta", x: 0, y: 0, z: -1.7, s: 1.36, rot: 0 }, { key: "meja", x: 0, y: 0, z: 1.12, s: 0.88, rot: 0 }, { key: "debu", x: -1.05, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "PROP_INDOS", x: -2.05, y: 2.55, z: 0.45, h: 1.45, sway: 0.012, moveToX: -1.15 }, { id: "PROP_NESOS", x: 2.05, y: 2.55, z: 0.45, h: 1.45, sway: 0.012, moveToX: 1.15 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.82, z: 0.45, h: 0.92, sway: 0.012 }, { id: "PROP_TANDA_TANYA", x: 2.95, y: 3.76, z: 0.45, h: 0.88, sway: 0.012 }] },
  { id: "S24", a: 4761, b: 4957, mid: 4859, pal: "map", camz: 7.55, glide: -1,
    env: [{ key: "panelPeta", x: 0, y: 0, z: -1.95, s: 1.3, rot: 0 }, { key: "asap", x: 3.34, y: 2.2, z: -1.55, s: 0.6, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.85, y: 0, z: 0.95, h: 3.4, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING", x: 2.85, y: 0, z: 0.95, h: 3.4, bob: 0.028 }, { id: "PROP_PANEL_HINDIA_VS_INDIA", x: 0, y: 2.45, z: 0.45, h: 2.05, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.9, z: 0.45, h: 0.82, sway: 0.012 }] },
  { id: "S25", a: 4957, b: 5185, mid: 5071, pal: "day", camz: 7.7, glide: 1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "CHAR_PEDAGANG_ASING", x: -1.25, y: 0, z: 1.12, h: 3.28, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0.3, y: 3.8, z: 0.45, h: 1.12, sway: 0.012 }] },
  { id: "S26", a: 5185, b: 5370, mid: 5277, pal: "dawn", camz: 7.65, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.1, s: 1.06, rot: 0 }, { key: "huruf3d", x: -0.2, y: 0, z: 1.12, s: 0.85, rot: 0 }, { key: "kilau", x: 1.9, y: 2.45, z: 0.05, s: 0.88, rot: 0 }, { key: "bendera3d", x: -3.95, y: 0, z: -0.9, s: 0.95, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: 2.92, y: 0, z: 0.95, h: 3.6, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: -0.2, y: 3.8, z: 0.45, h: 1.05, sway: 0.012 }] },
  { id: "S27", a: 5370, b: 5576, mid: 5473, pal: "library", camz: 7.5, glide: 1,
    env: [{ key: "perpusUmum", x: -0.5, y: 0, z: -2.3, s: 1.22, rot: 0 }, { key: "debu", x: 1.00, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_SARJANA_BELANDA", x: -2.8, y: 0, z: 0.95, h: 3.7, bob: 0.028 }, { id: "PROP_LABEL_HINDIA_BELANDA", x: 2.0, y: 4.12, z: 0.45, h: 0.95, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 2.0, y: 2.5, z: 0.45, h: 0.92, sway: 0.012, fadeIn: [0.2, 0.6] }] },
  { id: "S28", a: 5576, b: 5737, mid: 5656, pal: "library", camz: 7.5, glide: -1,
    env: [{ key: "perpus", x: -0.5, y: 0, z: -2.3, s: 1.22, rot: 0 }, { key: "debu", x: -1.00, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_BASTIAN_STAND", x: -2.6, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_BASTIAN_WRITE" }, { id: "PROP_KATA_INDONESIA", x: 2.0, y: 2.42, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S29", a: 5737, b: 5972, mid: 5854, pal: "library", camz: 7.5, glide: 1,
    env: [{ key: "perpus", x: -0.3, y: 0, z: -2.3, s: 1.22, rot: 0 }, { key: "buku3d", x: 1.65, y: 0, z: -0.05, s: 1.55, rot: -0.15 }],
    spr: [{ id: "CHAR_BASTIAN_WRITE", x: -2.6, y: 0, z: 0.95, h: 3.75, bob: 0.028, altId: "CHAR_BASTIAN_STAND" }, { id: "PROP_PELAT_1884_1894", x: 0.05, y: 3.68, z: 0.45, h: 1.05, sway: 0.012 }] },
  { id: "S30", a: 5972, b: 6143, mid: 6057, pal: "library", camz: 7.5, glide: -1,
    env: [{ key: "panelPeta", x: -0.6, y: 0, z: -1.9, s: 1.3, rot: 0 }, { key: "debu", x: 0.93, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_SARJANA_BELANDA", x: 2.68, y: 0, z: 0.95, h: 3.5, bob: 0.028 }, { id: "PROP_BUKU_BASTIAN", x: 1.9, y: 1.85, z: 0.75, h: 1.72, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: -0.4, y: 3.8, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S31", a: 6143, b: 6379, mid: 6261, pal: "congress", camz: 7.6, glide: 1,
    env: [{ key: "kongresWide", x: 0, y: 0, z: -2.65, s: 1.3, rot: 0 }, { key: "debu", x: -1.04, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_STAND", x: -2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "CHAR_PEMUDA_1928_2", x: 0, y: 0, z: 1.02, h: 3.45, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_3", x: 2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.83, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S32", a: 6379, b: 6573, mid: 6476, pal: "congress", camz: 7.6, glide: -1,
    env: [{ key: "kongresWide", x: 1.0, y: 0, z: -2.65, s: 1.3, rot: 0 }, { key: "debu", x: -1.05, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_STAND", x: -2.9, y: 0, z: 0.95, h: 3.35, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "CHAR_PEMUDA_1928_ORATOR", x: -0.95, y: 0, z: 1.02, h: 3.6, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PEMUDA_1928_2", x: 3.0, y: 0, z: 0.95, h: 3.3, bob: 0.028 }] },
  { id: "S33", a: 6573, b: 6769, mid: 6671, pal: "congress", camz: 7.6, glide: 1,
    env: [{ key: "kongres", x: -0.8, y: 0, z: -2.3, s: 1.38, rot: 0 }, { key: "debu", x: 1.00, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_ORATOR", x: -2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PEMUDA_1928_2", x: 0, y: 0, z: 1.02, h: 3.45, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_3", x: 2.6, y: 0, z: 0.95, h: 3.55, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.83, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S34", a: 6769, b: 6971, mid: 6870, pal: "congress", camz: 7.8, glide: -1,
    env: [{ key: "kongresWide", x: 0.7, y: 0, z: -2.7, s: 1.28, rot: 0 }, { key: "bendera3d", x: 3.65, y: 0, z: -1.15, s: 0.9, rot: 0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_STAND", x: -2.95, y: 0, z: 0.95, h: 3.3, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "CHAR_PEMUDA_1928_ORATOR", x: -1.5, y: 0, z: 1.02, h: 3.5, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PEMUDA_1928_2", x: 2.85, y: 0, z: 0.95, h: 3.3, bob: 0.028 }, { id: "PROP_BENDERA_MERAH_PUTIH", x: -4.15, y: 0, z: 0.4, h: 2.45, sway: 0.012 }] },
  { id: "S35", a: 6971, b: 7192, mid: 7081, pal: "merdeka", camz: 7.65, glide: 1,
    env: [{ key: "panggung", x: -0.35, y: 0, z: -2.75, s: 1.18, rot: 0 }],
    spr: [{ id: "CHAR_PROKLAMATOR_GENERIK", x: -0.85, y: 0, z: 1.02, h: 3.48, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_STAND", x: 2.68, y: 0, z: 0.95, h: 3.45, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "PROP_PELAT_17_AGUSTUS_1945", x: 0.35, y: 3.88, z: 0.45, h: 0.88, sway: 0.012 }] },
  { id: "S36", a: 7192, b: 7351, mid: 7271, pal: "dawn", camz: 7.65, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "bendera3d", x: -2.75, y: 0, z: -0.8, s: 1.05, rot: 0 }, { key: "kilau", x: 2.15, y: 2.45, z: 0.05, s: 0.85, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -3.0, y: 0, z: 0.95, h: 3.4, bob: 0.028 }, { id: "CHAR_PROKLAMATOR_GENERIK", x: 2.62, y: 0, z: 0.95, h: 3.7, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0.35, y: 3.68, z: 0.45, h: 1.18, sway: 0.012 }, { id: "PROP_PELAT_1945", x: 1.35, y: 1.72, z: 0.8, h: 1.0, sway: 0.012 }] },
  { id: "S37", a: 7351, b: 7508, mid: 7429, pal: "interior", camz: 7.45, glide: 1,
    env: [{ key: "ruangJurnal", x: 0, y: 0, z: -2.2, s: 1.42, rot: 0 }, { key: "meja", x: 0, y: 0, z: -0.5, s: 1.05, rot: 0 }, { key: "debu", x: 0.90, y: 1.35, z: -0.35, s: 0.46, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.6, y: 0, z: 0.95, h: 3.7, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 2.6, y: 0, z: 0.95, h: 3.7, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "PROP_TANDA_TANYA", x: 0, y: 3.72, z: 0.45, h: 1.05, sway: 0.012 }, { id: "PROP_DOKUMEN_INDUNESIA_CORET", x: 0, y: 2.48, z: 0.45, h: 1.35, sway: 0.012 }] },
  { id: "S38", a: 7508, b: 7699, mid: 7603, pal: "day", camz: 7.8, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "kelapa", x: -4.35, y: 0, z: -1.4, s: 0.9, rot: 0 }],
    spr: [{ id: "CHAR_EARL_STAND", x: -2.92, y: 0, z: 0.95, h: 3.25, bob: 0.028, altId: "CHAR_EARL_WRITE" }, { id: "CHAR_LOGAN_STAND", x: 2.92, y: 0, z: 0.95, h: 3.25, bob: 0.028, altId: "CHAR_LOGAN_POINT" }, { id: "CHAR_PENDUDUK_PULAU", x: -1.5, y: 0, z: 0.95, h: 3.5, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_STAND", x: 1.5, y: 0, z: 0.95, h: 3.5, bob: 0.028, altId: "CHAR_PEMUDA_1928_ORATOR" }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.9, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S39", a: 7699, b: 7918, mid: 7808, pal: "dawn", camz: 7.7, glide: 1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.05, s: 1.08, rot: 0 }, { key: "kilau", x: -2.35, y: 2.55, z: 0.05, s: 0.85, rot: 0 }],
    spr: [{ id: "CHAR_PEMUDA_1928_ORATOR", x: -2.62, y: 0, z: 0.95, h: 3.6, bob: 0.028, altId: "CHAR_PEMUDA_1928_STAND" }, { id: "CHAR_PROKLAMATOR_GENERIK", x: 0, y: 0, z: 1.02, h: 3.42, bob: 0.028 }, { id: "CHAR_PENDUDUK_PULAU_2", x: 2.62, y: 0, z: 0.95, h: 3.5, bob: 0.028 }, { id: "PROP_BENDERA_MERAH_PUTIH", x: -3.95, y: 0, z: 0.35, h: 2.6, sway: 0.012 }, { id: "PROP_KATA_INDONESIA", x: 0.25, y: 3.85, z: 0.45, h: 0.95, sway: 0.012 }] },
  { id: "S40", a: 7918, b: 8137, mid: 8027, pal: "dawn", camz: 7.8, glide: -1,
    env: [{ key: "pijakan", x: 0, y: 0, z: 0, s: 1, rot: 0 }, { key: "kepulauanWide", x: 0, y: 0, z: -3.2, s: 1.05, rot: 0 }, { key: "huruf3d", x: 0, y: 0, z: 1.05, s: 0.82, rot: 0 }, { key: "bendera3d", x: -3.9, y: 0, z: -0.75, s: 1.0, rot: 0 }, { key: "kilau", x: 2.05, y: 2.65, z: 0.4, s: 0.91, rot: 0 }],
    spr: [{ id: "CHAR_PENDUDUK_PULAU", x: -2.85, y: 0, z: 0.95, h: 3.5, bob: 0.028 }, { id: "CHAR_PEMUDA_1928_2", x: 2.85, y: 0, z: 0.95, h: 3.5, bob: 0.028 }, { id: "PROP_KATA_INDONESIA", x: 0, y: 3.84, z: 0.45, h: 1.0, sway: 0.012 }] },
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
  [5576, 5711, "BASTIAN MENYEBARKAN NAMA"],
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

// Shell staging anti-studio rev2: ruangan tertutup yang membingkai shot
// dari dekat kamera untuk palet interior, dan tanah bertekstur plus
// foreground tepi frame dan horizon terisi untuk palet outdoor. Ini
// staging infrastructure seperti backdrop silinder dan ground disc lama,
// bukan aset manifest baru. Tekstur canvas prosedural di-cache bersama
// antar shot dan tidak pernah di-dispose karena grup shot di-cache.
type ShellVariant = "room" | "library" | "maproom" | "congress" | "island" | "harbor" | "stage";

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
    private variant: ShellVariant,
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
    if (variant === "island" || variant === "harbor" || variant === "stage") {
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

  /** Ruangan tertutup membingkai shot: lantai kayu sampai bawah kamera,
   *  dinding belakang dan samping, langit-langit dan balok sudut atas,
   *  kusen pintu atau tepi rak buku dan lampu gantung dekat kamera di
   *  tepi frame. Tengah frame bebas untuk subjek dan pelat. */
  private roomShell(): void {
    const wall: Record<string, string> = {
      interior: "#77593A", library: "#65482E", map: "#3A5A66", congress: "#DEC79E",
    };
    const wallSide: Record<string, string> = {
      interior: "#5E452C", library: "#4E3824", map: "#2E4852", congress: "#C8AC7C",
    };
    const trim = this.std(this.pal === "congress" ? "#8A6A44" : "#4A3220");
    const trimLight = this.std(this.pal === "congress" ? "#F0E2C2" : "#8A6844");
    this.groundPlane("wood", this.pal === "congress" ? "#FFFFFF" : "#C8A888", 60, 44, -6);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(36, 14), this.std(wall[this.pal] ?? "#77593A"));
    back.position.set(0, 4.6, -10.5);
    back.receiveShadow = true;
    this.group.add(back);
    for (const side of [-1, 1]) {
      const sideWall = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 14), this.std(wallSide[this.pal] ?? "#5E452C"),
      );
      sideWall.position.set(side * 8.4, 4.6, -3);
      sideWall.rotation.y = -side * Math.PI / 2;
      sideWall.receiveShadow = true;
      this.group.add(sideWall);
    }
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 30),
      this.std(this.pal === "congress" ? "#CBB894" : "#4E3826"),
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 6.1, -4);
    this.group.add(ceiling);
    for (const bz of [1.6, -0.4, -2.4, -4.4]) this.box(17, 0.32, 0.34, trim, 0, 5.72, bz);
    // Balok langit-langit sudut atas dekat kamera, tengah atas bebas.
    for (const side of [-1, 1]) this.box(2.7, 0.3, 0.32, trim, side * 3.05, 3.66, 3.42);
    // Karpet tengah lantai foreground, strip lantai kosong hilang.
    this.box(5.0, 0.03, 2.9, this.std("#4E2A20"), 0, 0.012, 2.55);
    this.box(4.6, 0.035, 2.55, this.std(this.pal === "map" ? "#2E5A5E" : "#6E342A"), 0, 0.02, 2.55);

    const bookCols = ["#7A2A22", "#24382E", "#2A3A5A", "#8A6A2E", "#5A3A5E", "#355E4E"];
    const swayers: Array<{ m: THREE.Object3D; phase: number; amp: number }> = [];
    for (const side of [-1, 1]) {
      if (this.variant === "library") {
        // Tepi rak buku dekat kamera membingkai kiri dan kanan frame.
        this.box(0.72, 4.7, 0.6, this.std("#3E2A18"), side * 3.05, 2.35, 3.35);
        for (let row = 0; row < 6; row++) {
          const y = 0.72 + row * 0.62;
          this.box(0.66, 0.06, 0.1, trim, side * 3.05, y - 0.3, 3.66);
          for (let i = 0; i < 5; i++) {
            this.box(
              0.11, 0.44 + ((row + i) % 3) * 0.04, 0.08,
              this.std(bookCols[(row * 5 + i + (side > 0 ? 2 : 0)) % bookCols.length]),
              side * 3.05 + (i - 2) * 0.13, y, 3.67,
            );
          }
        }
      } else if (this.variant === "congress") {
        // Kolom aula dan tirai merah tepi frame.
        this.cyl(0.24, 0.29, 4.7, this.std("#EFE4CC"), side * 3.0, 2.35, 3.42, 16);
        this.box(0.64, 0.3, 0.62, trim, side * 3.0, 4.42, 3.42);
        this.box(0.64, 0.34, 0.62, trim, side * 3.0, 0.17, 3.42);
        const drape = this.box(0.22, 3.6, 0.1, this.std("#7A2A22"), side * 2.7, 2.3, 3.35);
        swayers.push({ m: drape, phase: side * 1.7, amp: 0.012 });
      } else {
        // Kusen pintu dan panel dinding dekat kamera, seperti kamera
        // berdiri di ambang ruangan. Maproom ditambah gulungan peta.
        this.box(1.15, 4.9, 0.28, this.std(wallSide[this.pal] ?? "#5E452C"), side * 3.42, 2.45, 3.42);
        this.box(0.4, 4.7, 0.42, trim, side * 2.98, 2.35, 3.42);
        this.box(0.12, 4.7, 0.46, trimLight, side * 2.74, 2.35, 3.42);
        this.box(1.15, 0.9, 0.32, trim, side * 3.42, 0.45, 3.42);
        const curtain = this.box(0.16, 3.2, 0.08, this.std("#5E2A22"), side * 2.66, 2.2, 3.3);
        swayers.push({ m: curtain, phase: side * 2.3, amp: 0.014 });
        if (this.variant === "maproom") {
          for (let i = 0; i < 3; i++) {
            const roll = this.cyl(
              0.055, 0.055, 1.5, this.std(i % 2 ? "#EFE4CC" : "#D8C49C"),
              side * (2.62 + i * 0.13), 0.75, 3.12, 10,
            );
            roll.rotation.z = side * 0.16;
          }
        }
      }
      // Lampu gantung sudut atas, berayun halus dan berkedip lembut.
      const lamp = new THREE.Group();
      lamp.position.set(side * 2.62, 3.74, 3.32);
      this.group.add(lamp);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), this.std("#2A2018"));
      cord.position.y = -0.21;
      lamp.add(cord);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.27, 0.3, 18),
        this.std(this.pal === "map" ? "#2E4A42" : "#6E4E22", 0.6),
      );
      shade.position.y = -0.56;
      shade.castShadow = true;
      lamp.add(shade);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: "#FFE2B8", emissive: "#FFC080", emissiveIntensity: 1.6, roughness: 0.4,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), bulbMat);
      bulb.position.y = -0.72;
      lamp.add(bulb);
      swayers.push({ m: lamp, phase: side * 0.9, amp: 0.045 });
      this.updaters.push((_frame, _u, t) => {
        bulbMat.emissiveIntensity = 1.6 + 0.18 * Math.sin(t * 9.1 + side) + 0.07 * Math.sin(t * 23.7);
      });
    }
    if (this.variant === "congress") {
      // Bunting merah putih sudut atas aula, bergelombang halus.
      const triShape = new THREE.Shape();
      triShape.moveTo(-0.16, 0);
      triShape.lineTo(0.16, 0);
      triShape.lineTo(0, -0.34);
      triShape.closePath();
      const triGeo = new THREE.ShapeGeometry(triShape);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const m = new THREE.Mesh(
            triGeo,
            new THREE.MeshStandardMaterial({
              color: i % 2 ? "#F6F1E2" : "#B82A2A", side: THREE.DoubleSide, roughness: 0.95,
            }),
          );
          m.position.set(side * (1.85 + i * 0.34), 3.5 - Math.sin((i / 5) * Math.PI) * 0.1, 3.3);
          this.group.add(m);
          const phase = i * 0.8 + side;
          this.updaters.push((_frame, _u, t) => {
            m.rotation.x = Math.sin(t * 2.1 + phase) * 0.16;
          });
        }
      }
    }
    this.updaters.push((_frame, _u, t) => {
      for (const s of swayers) s.m.rotation.z = Math.sin(t * 1.35 + s.phase) * s.amp;
    });
  }

  /** Outdoor anti-studio: langit gradasi, bukit dan barisan pohon di
   *  horizon, tanah bertekstur sampai bawah kamera, foreground tepi
   *  frame sesuai lokasi, awan dan burung bergerak. */
  private outdoorShell(): void {
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 38),
      new THREE.MeshBasicMaterial({ map: shellTexture("sky_" + this.pal), fog: false }),
    );
    sky.position.set(0, 9.5, -24);
    this.group.add(sky);
    const groundKind = this.variant === "harbor" ? "dock"
      : this.pal === "dawn" ? "sand"
      : this.pal === "dusk" ? "dirt" : "grass";
    const groundTint = this.pal === "dusk" ? "#D8B898" : "#FFFFFF";
    this.groundPlane(groundKind, groundTint, 120, 84, -14);
    if (this.variant === "harbor") {
      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(120, 18), this.std("#2E6A7E", 0.35),
      );
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, 0.0, -17);
      water.receiveShadow = true;
      this.group.add(water);
      for (let i = 0; i < 8; i++) {
        const wave = this.box(
          1.6, 0.04, 0.16, this.std("#9CC8D8", 0.4),
          -10 + i * 2.8, 0.05, -10.5 - (i % 3) * 1.8,
        );
        wave.castShadow = false;
        const baseX = wave.position.x;
        this.updaters.push((_frame, _u, t) => {
          wave.position.x = baseX + Math.sin(t * 1.1 + i * 1.7) * 0.35;
        });
      }
    } else {
      // Jalan tanah tengah menuju subjek, lantai depan tidak polos.
      this.box(2.3, 0.025, 8.5, this.texMat("sand", "#E4D2AC"), 0, 0.012, 0.9);
    }
    // Bukit jauh dan barisan pohon horizon.
    const hillMat = this.std(this.pal === "dusk" ? "#6E6A4E" : "#5E7A4E");
    for (const [hx, hs] of [[-10, 8], [0, 10], [10, 8]] as Array<[number, number]>) {
      const hill = this.sph(1, hillMat, hx, 0.2, -18.5, 1);
      hill.scale.set(hs, 2.3, 2.6);
      hill.castShadow = false;
    }
    const trunkMat = this.std("#5A4230");
    const leafMat = this.std(this.pal === "dusk" ? "#4E5E34" : "#3E6A34");
    for (let i = -7; i <= 7; i++) {
      if (this.variant === "harbor" && Math.abs(i) <= 3) continue;
      const x = i * 2.15 + ((i % 3) * 0.4);
      const z = -12.5 - (Math.abs(i) % 3) * 1.1;
      const hgt = 1.5 + ((Math.abs(i) * 37) % 10) * 0.09;
      this.cyl(0.09, 0.13, hgt, trunkMat, x, hgt / 2, z, 8);
      const canopy = this.sph(0.85, leafMat, x, hgt + 0.55, z, 0.82);
      canopy.castShadow = false;
    }
    if (this.variant === "harbor") {
      // Tiang dan layar kapal jauh di horizon pelabuhan.
      for (const mx of [-4.2, 3.4]) {
        this.cyl(0.05, 0.07, 3.6, trunkMat, mx, 1.8, -13.2, 8);
        const sailShape = new THREE.Shape();
        sailShape.moveTo(0, 0);
        sailShape.lineTo(0, 2.2);
        sailShape.lineTo(1.25, 0.15);
        sailShape.closePath();
        const sail = new THREE.Mesh(
          new THREE.ShapeGeometry(sailShape),
          new THREE.MeshStandardMaterial({ color: "#F4EDDC", side: THREE.DoubleSide, roughness: 0.95 }),
        );
        sail.position.set(mx + 0.06, 1.15, -13.15);
        this.group.add(sail);
      }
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
      const baseX = -9 + i * 6;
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
        bird.position.x = -11 + k * 22;
        bird.position.y = 5.3 + i * 0.45 + Math.sin(t * 1.7 + i * 2.2) * 0.22;
        const flap = Math.sin(t * 9 + i * 1.9) * 0.55;
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      });
    }
    // Foreground tepi frame dekat kamera, tengah bebas.
    const woodMat = this.texMat("wood", "#D8BE98");
    const darkWood = this.std("#5A4230");
    const swayers: Array<{ m: THREE.Object3D; phase: number; amp: number }> = [];
    for (const side of [-1, 1]) {
      if (this.variant === "harbor") {
        this.box(0.92, 0.92, 0.92, woodMat, side * 3.15, 0.46, 3.0, side * 0.25);
        this.box(0.68, 0.68, 0.68, woodMat, side * 3.28, 1.24, 3.05, -side * 0.18);
        this.cyl(0.34, 0.38, 0.88, darkWood, side * 2.68, 0.44, 3.35, 14);
        const rope = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 10, 24), this.std("#C9B184"));
        rope.rotation.x = Math.PI / 2;
        rope.position.set(side * 2.3, 0.07, 3.6);
        rope.castShadow = true;
        rope.receiveShadow = true;
        this.group.add(rope);
        // Tiang lentera dermaga sudut atas berayun halus.
        this.cyl(0.06, 0.08, 3.7, darkWood, side * 3.08, 1.85, 3.22, 10);
        const lantern = new THREE.Group();
        lantern.position.set(side * 2.86, 3.62, 3.22);
        this.group.add(lantern);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.07), darkWood);
        arm.position.x = side * 0.11;
        lantern.add(arm);
        const lampMat = new THREE.MeshStandardMaterial({
          color: "#FFD9A8", emissive: "#FFB060", emissiveIntensity: 1.3, roughness: 0.5,
        });
        const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.24), lampMat);
        lampBox.position.set(-side * 0.12, -0.3, 0);
        lantern.add(lampBox);
        swayers.push({ m: lantern, phase: side * 1.3, amp: 0.05 });
        this.updaters.push((_frame, _u, t) => {
          lampMat.emissiveIntensity = 1.3 + 0.22 * Math.sin(t * 8.3 + side * 2);
        });
      } else {
        // Batang palma miring dan pelepah sudut atas.
        const trunk = this.cyl(0.09, 0.15, 4.7, this.std("#7A5E42"), side * 3.1, 2.3, 3.15, 10);
        trunk.rotation.z = side * 0.1;
        const fronds = new THREE.Group();
        fronds.position.set(side * 2.86, 4.58, 3.15);
        fronds.scale.x = side;
        this.group.add(fronds);
        for (let i = 0; i < 6; i++) {
          const frondGeo = new THREE.BoxGeometry(1.55, 0.05, 0.3);
          frondGeo.translate(0.72, 0, 0);
          const frond = new THREE.Mesh(frondGeo, this.std("#4E7A3E"));
          frond.rotation.set(0, (i - 2.5) * 0.42, 0.55 - i * 0.19);
          frond.castShadow = true;
          fronds.add(frond);
        }
        swayers.push({ m: fronds, phase: side * 0.7, amp: 0.03 });
        // Pagar, semak, batu, dan rumput sudut bawah.
        for (let i = 0; i < 4; i++) {
          this.box(0.09, 0.85, 0.09, darkWood, side * (2.62 + i * 0.42), 0.42, 3.28);
        }
        this.box(1.55, 0.08, 0.06, darkWood, side * 3.25, 0.68, 3.28, 0, side * 0.03);
        this.box(1.55, 0.08, 0.06, darkWood, side * 3.25, 0.34, 3.28, 0, side * 0.03);
        this.sph(0.62, leafMat, side * 3.18, 0.32, 2.92, 0.62);
        this.sph(0.42, this.std("#4E7A3E"), side * 2.82, 0.24, 3.18, 0.6);
        this.sph(0.34, this.std("#8A8578"), side * 2.7, 0.15, 3.42, 0.55);
        for (let i = 0; i < 5; i++) {
          const tuft = new THREE.Mesh(
            new THREE.ConeGeometry(0.09, 0.44, 7), this.std("#55853F"),
          );
          tuft.position.set(side * (2.45 + i * 0.24), 0.2, 3.45 - (i % 2) * 0.22);
          tuft.castShadow = true;
          this.group.add(tuft);
          swayers.push({ m: tuft, phase: i * 1.1 + side, amp: 0.07 });
        }
        if (this.variant === "stage") {
          // Bendera kecil merah putih di tiang pagar, berkibar.
          const flag = new THREE.Group();
          flag.position.set(side * 2.62, 1.02, 3.28);
          this.group.add(flag);
          const red = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 0.03), this.std("#B82A2A"));
          red.position.set(-side * 0.22, 0.08, 0);
          flag.add(red);
          const white = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 0.03), this.std("#F6F1E2"));
          white.position.set(-side * 0.22, -0.07, 0);
          flag.add(white);
          this.updaters.push((_frame, _u, t) => {
            flag.rotation.y = Math.sin(t * 3.1 + side) * 0.28;
          });
        }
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
  const keys = shot.env.map((e) => e.key);
  const variant: ShellVariant =
    shot.pal === "interior" ? "room"
    : shot.pal === "library" ? "library"
    : shot.pal === "map" ? "maproom"
    : shot.pal === "congress" ? "congress"
    : keys.some((k) => k === "pelHindia" || k === "pelSingapura") ? "harbor"
    : keys.includes("panggung") ? "stage"
    : "island";
  const b = new ShotBuilder(tex, palette, shot.pal, variant);
  for (const e of shot.env) b.add3(e);
  for (const s of shot.spr) b.sprite(s, shot.mid);
  if (variant === "room" || variant === "library" || variant === "maproom" || variant === "congress") {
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
  // Rev2 kamera di dalam ruangan (arahan wowo 2026-12-12): fov 44,
  // camz shot 7.4-7.8 dengan push-in halus 0.22, kamera rendah
  // y 2.42 ke 2.32 dan target y 1.64 supaya langit-langit dan dinding
  // atas mengisi frame dan strip lantai studio depan menyusut. Glide
  // sempit plus minus 0.34 supaya subjek tepi dan foreground ruangan
  // tidak kepotong atau menutup tengah. Kaki karakter tetap di atas
  // zona subtitle sekitar 86 persen, pelat utuh di safe zone.
  const gx = shot.glide * lerp(-0.34, 0.34, glideEase(u));
  const camPos = new THREE.Vector3(gx, lerp(2.42, 2.32, glideEase(u)), shot.camz - 0.22 * glideEase(u));
  const target = new THREE.Vector3(gx * 0.35, 1.64, -0.8);
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 44;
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
        position: "absolute", top: 540, left: 0, right: 0, textAlign: "center",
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
          camera={{ fov: 44, near: 0.1, far: 140 }}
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
