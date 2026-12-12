// Bowo.tsx - Produksi video sarkas IG "Bowo self-love" (INFOIN AJA).
// Gaya Nama Indonesia rev2/rev3: interior di dalam ruangan sungguhan,
// dinding samping dan belakang mengisi frame, balok langit-langit,
// lantai sampai bawah kamera, meja foreground, kamera dekat di dalam
// ruang, karakter hero besar. Bukan diorama panggung gaya lama.
// Aset diimpor langsung dari library baru assets/ (tanpa gambar AI,
// tanpa GLB). Frame table terkunci di timing.ts: 2828 frame, 94,27
// detik, 30 fps, 1080x1920, 33 shot VO + end card.
// Subtitle Full Ricks satu kata sekitar 72 persen dari atas, Poppins
// ExtraBold 96px, putih outline hitam tebal, tanpa pill. Kata naskah
// persis, timing Whisper. Tanpa em dash, tanpa en dash.
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  PAL,
  buildAyamGeprek,
  buildEsKopi,
  buildGorengan,
  buildHp,
  buildJamAlarm,
  buildMeja,
  buildJalanPagi,
  buildKafeKopi,
  buildKamarBowo,
  buildLights,
  buildPartikel,
  buildPohon,
  buildTanaman,
  buildPosterPromo,
  buildRuangDokter,
  buildSepatuBerdebu,
  buildSky,
  buildTimbangan,
  buildTongkronganMalam,
  buildWarungGeprek,
  characterBillboard,
  characterTexture,
  type CharacterId,
  type CharOpts,
  type TimeOfDay,
} from "../../../../assets/index";
import { FPS, SHOTS, TOTAL_FRAMES, WORDS, type ShotDef } from "./timing";

export const BOWO_FRAMES = TOTAL_FRAMES;

type V3 = [number, number, number];
type Updater = (t: number, u: number) => void;
interface BuiltShot {
  group: THREE.Group;
  tod: TimeOfDay;
  camFrom: V3;
  camTo: V3;
  tgtFrom: V3;
  tgtTo: V3;
  fov: number;
  update: Updater;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [
  lerp(a[0], b[0], u),
  lerp(a[1], b[1], u),
  lerp(a[2], b[2], u),
];

class ShotBuilder {
  group = new THREE.Group();
  updaters: Updater[] = [];
  constructor(env: THREE.Group, tod: TimeOfDay) {
    this.group.add(env);
    const envUpdate = env.userData.update as
      | ((t: number) => void)
      | undefined;
    if (envUpdate) this.updaters.push((t) => envUpdate(t));
    this.group.add(buildSky(tod));
    this.group.add(buildLights(tod));
  }
  add(obj: THREE.Object3D, pos: V3, rotY = 0) {
    obj.position.set(...pos);
    obj.rotation.y = rotY;
    this.group.add(obj);
    return obj;
  }
  /** Aktor billboard 2D hero: bob napas + goyang halus, opsional
   *  fase kaki jalan/lari bergantian dan gerak posisi. */
  actor(
    id: CharacterId,
    heightM: number,
    opts: CharOpts,
    pos: V3,
    o: {
      rotY?: number;
      bobAmp?: number;
      bobHz?: number;
      swayAmp?: number;
      phaseFlip?: boolean;
      moveTo?: V3;
      phase0?: number;
    } = {},
  ) {
    const ch = characterBillboard(id, heightM, opts);
    ch.position.set(...pos);
    ch.rotation.y = o.rotY ?? 0;
    this.group.add(ch);
    const bobAmp = o.bobAmp ?? 0.02;
    const bobHz = o.bobHz ?? 0.55;
    const swayAmp = o.swayAmp ?? 0.012;
    const phase0 = o.phase0 ?? Math.random() * 0; // deterministik: 0
    let texA: THREE.Texture | null = null;
    let texB: THREE.Texture | null = null;
    if (o.phaseFlip) {
      texA = characterTexture(id, { ...opts, phase: 0.15 });
      texB = characterTexture(id, { ...opts, phase: 0.65 });
    }
    const plane = ch.userData.plane as THREE.Mesh;
    this.updaters.push((t, u) => {
      const bob = Math.abs(Math.sin((t + phase0) * Math.PI * 2 * bobHz));
      ch.position.y = bob * bobAmp;
      ch.rotation.z = Math.sin((t + phase0) * Math.PI * 2 * bobHz * 0.5) * swayAmp;
      if (o.moveTo) {
        const g = glide(u);
        ch.position.x = lerp(pos[0], o.moveTo[0], g);
        ch.position.z = lerp(pos[2], o.moveTo[2], g);
      }
      if (texA && texB) {
        const mat = plane.material as THREE.MeshStandardMaterial;
        const want = Math.floor(t * 3.2) % 2 === 0 ? texA : texB;
        if (mat.map !== want) {
          mat.map = want;
          mat.needsUpdate = true;
        }
      }
    });
    return ch;
  }
  /** Partikel melayang (uap makanan, bintang pede, debu cahaya). */
  particles(
    n: number,
    area: [number, number, number],
    color: string,
    size: number,
    pos: V3,
    rise = 0.14,
  ) {
    const p = buildPartikel(n, area, color, size);
    p.position.set(...pos);
    this.group.add(p);
    const base = p.userData.basePos as Float32Array;
    this.updaters.push((t) => {
      const attr = p.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        attr.setY(i, base[i * 3 + 1] + Math.sin(t * 1.6 + i * 1.7) * rise);
        attr.setX(i, base[i * 3] + Math.sin(t * 0.9 + i) * 0.12);
      }
      attr.needsUpdate = true;
    });
    return p;
  }
  /** Prop berdenyut atau bergetar (HP, poster, alarm, timbangan). */
  pulse(obj: THREE.Object3D, amp = 0.05, hz = 1.6, shake = 0) {
    const baseScale = obj.scale.x;
    const baseRotZ = obj.rotation.z;
    const baseY = obj.position.y;
    this.updaters.push((t) => {
      const s = baseScale * (1 + Math.sin(t * Math.PI * 2 * hz) * amp);
      obj.scale.setScalar(s);
      obj.position.y = baseY + Math.abs(Math.sin(t * Math.PI * 2 * hz)) * amp * 0.5;
      if (shake > 0) obj.rotation.z = baseRotZ + Math.sin(t * 42) * shake;
    });
    return obj;
  }
  build(camFrom: V3, camTo: V3, tgtFrom: V3, tgtTo: V3, tod: TimeOfDay, fov = 50): BuiltShot {
    return {
      group: this.group,
      tod,
      camFrom,
      camTo,
      tgtFrom,
      tgtTo,
      fov,
      update: (t, u) => this.updaters.forEach((fn) => fn(t, u)),
    };
  }
}

// Kamera indoor baku preview aset: di dalam ruang, dekat, hero besar.
const CAM_IN: V3 = [1.05, 2.0, 4.6];
const TGT_IN: V3 = [-0.3, 1.32, -1.2];

function buildShot(shot: ShotDef): BuiltShot {
  // Framing vertikal 1080x1920 fov 50: setengah lebar terlihat hanya
  // sekitar 0,26 x jarak kamera. Karakter mengelompok x -0,85..0,85
  // di z sekitar 1,2, prop foreground x -0,6..0,6 di z sekitar 2,7,
  // kamera dekat di dalam ruang z 4,2..4,9. Hero sekitar 55-65 persen
  // tinggi frame, dinding dan balok mengisi tepi.
  switch (shot.id) {
    case "B01": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.05, { pose: "dudukTongkrongan", expr: "santai" }, [-0.45, 0, 1.35]);
      b.actor("teman1", 1.96, { pose: "nasehatin", expr: "netral" }, [0.52, 0, 1.2]);
      b.actor("teman2", 1.86, { pose: "duduk", expr: "senyum" }, [0.05, 0, 0.3]);
      b.particles(26, [2.6, 1.6, 2.0], "#FFD98A", 0.035, [0, 1.5, 0.7]);
      return b.build([0.35, 2.05, 4.85], [0.18, 1.99, 4.4], [-0.1, 1.34, -1.0], [-0.08, 1.32, -1.0], "malam");
    }
    case "B02": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.14, { pose: "ceramah", expr: "pede" }, [-0.22, 0, 1.35], { bobAmp: 0.028 });
      b.actor("teman1", 1.9, { pose: "geleng", expr: "capek" }, [0.7, 0, 0.65]);
      b.particles(30, [2.2, 1.8, 1.6], "#FFD98A", 0.04, [-0.15, 1.7, 0.9], 0.2);
      return b.build([0.35, 2.0, 4.55], [0.12, 1.96, 4.05], [-0.15, 1.34, -0.6], [-0.18, 1.32, -0.6], "malam");
    }
    case "B03": {
      const b = new ShotBuilder(buildKamarBowo(), "pagi");
      b.actor("bowo", 2.1, { pose: "stand", expr: "pede" }, [-0.05, 0, 1.0], { bobAmp: 0.024 });
      b.particles(24, [2.6, 2.0, 2.0], "#FFE9B0", 0.03, [0, 1.4, 0.5]);
      return b.build([-0.45, 1.95, 4.35], [0.28, 1.92, 4.05], [-0.05, 1.38, -1.0], [0, 1.36, -1.0], "pagi");
    }
    case "B04": {
      const b = new ShotBuilder(buildKamarBowo(), "pagi");
      b.actor("bowo", 2.12, { pose: "ceramah", expr: "pede" }, [-0.12, 0, 1.1], { bobAmp: 0.03 });
      b.particles(46, [2.4, 2.4, 1.8], "#FFD98A", 0.05, [-0.05, 1.6, 0.8], 0.3);
      return b.build([0.42, 1.78, 4.25], [0.24, 2.1, 3.95], [-0.12, 1.32, -0.8], [-0.1, 1.54, -0.8], "pagi");
    }
    case "B05": {
      const b = new ShotBuilder(buildKafeKopi(), "siang");
      b.actor("bowo", 2.06, { pose: "minumKopi", expr: "pede" }, [-0.32, 0, 1.2], { bobAmp: 0.026 });
      b.add(buildMeja(1.45, 0.8, 0.86), [0.62, 0, 2.85], 0.15);
      const kopi = b.add(buildEsKopi(1.45), [0.48, 0.9, 2.72]);
      b.pulse(kopi, 0.03, 1.2);
      b.particles(20, [2.2, 1.4, 1.6], "#FFE9B0", 0.03, [-0.1, 1.6, 0.9]);
      return b.build([0.6, 2.05, 4.7], [0.35, 1.99, 4.25], [-0.2, 1.34, -1.0], [-0.25, 1.32, -1.0], "siang");
    }
    case "B06A": {
      const b = new ShotBuilder(buildWarungGeprek(), "siang");
      b.actor("bowo", 2.08, { pose: "makanGeprek", expr: "ngotot" }, [-0.18, 0, 1.25], { bobAmp: 0.03, bobHz: 0.8 });
      b.add(buildMeja(1.5, 0.82, 0.84), [0.58, 0, 2.62], -0.12);
      const geprek = b.add(buildAyamGeprek(1.25), [0.48, 0.88, 2.56]);
      b.pulse(geprek, 0.025, 1.4);
      b.particles(30, [1.5, 1.0, 1.2], "#FFFFFF", 0.045, [0.3, 1.4, 2.2], 0.22);
      return b.build([0.55, 2.02, 4.65], [0.32, 1.96, 4.2], [-0.1, 1.32, -1.0], [-0.05, 1.3, -0.9], "siang");
    }
    case "B06B": {
      const b = new ShotBuilder(buildWarungGeprek(), "siang");
      b.actor("bowo", 2.08, { pose: "makanGeprek", expr: "senyum" }, [-0.3, 0, 1.3], { bobAmp: 0.03, bobHz: 0.85 });
      b.add(buildMeja(1.55, 0.82, 0.84), [0.55, 0, 2.62], 0.1);
      const gorengan = b.add(buildGorengan(1.3), [0.38, 0.88, 2.57]);
      b.pulse(gorengan, 0.03, 1.5);
      const kopi = b.add(buildEsKopi(1.35), [0.82, 0.88, 2.72]);
      b.pulse(kopi, 0.02, 1.1);
      b.particles(26, [1.6, 1.0, 1.2], "#FFFFFF", 0.04, [0.2, 1.4, 2.2], 0.2);
      return b.build([0.3, 2.0, 4.6], [0.08, 1.95, 4.15], [-0.18, 1.32, -1.0], [-0.2, 1.3, -0.9], "siang");
    }
    case "B07": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 1.98, { pose: "nasehatin", expr: "netral" }, [-0.56, 0, 1.2]);
      b.actor("bowo", 2.05, { pose: "dudukTongkrongan", expr: "santai" }, [0.45, 0, 1.3], { swayAmp: 0.03, bobHz: 0.4 });
      b.particles(22, [2.6, 1.5, 2.0], "#FFD98A", 0.035, [0, 1.5, 0.7]);
      return b.build([-0.5, 2.02, 4.7], [-0.15, 1.97, 4.35], [0.02, 1.33, -1.0], [0.05, 1.31, -1.0], "malam");
    }
    case "B08A": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.14, { pose: "ceramah", expr: "pede" }, [-0.25, 0, 1.35], { bobAmp: 0.03 });
      b.actor("teman2", 1.9, { pose: "duduk", expr: "netral" }, [0.7, 0, 0.65]);
      b.particles(28, [2.3, 1.8, 1.6], "#FFD98A", 0.04, [-0.1, 1.7, 0.9], 0.18);
      return b.build([0.4, 2.0, 4.6], [0.15, 1.96, 4.1], [-0.18, 1.34, -0.7], [-0.2, 1.32, -0.7], "malam");
    }
    case "B08B": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.16, { pose: "ceramah", expr: "ngotot" }, [0.18, 0, 1.4], { bobAmp: 0.032, bobHz: 0.7 });
      b.actor("teman1", 1.92, { pose: "geleng", expr: "capek" }, [-0.72, 0, 0.6]);
      b.particles(28, [2.3, 1.8, 1.6], "#FFD98A", 0.04, [0.15, 1.7, 0.9], 0.18);
      return b.build([-0.25, 2.0, 4.55], [0.0, 1.95, 4.05], [0.08, 1.34, -0.7], [0.12, 1.32, -0.7], "malam");
    }
    case "B09A": {
      const b = new ShotBuilder(buildRuangDokter(), "siang");
      b.actor("dokter", 2.0, { pose: "menjelaskan", expr: "senyum" }, [-0.5, 0, 1.05]);
      b.actor("bowo", 2.05, { pose: "stand", expr: "ngotot" }, [0.48, 0, 1.2], { rotY: 0.3 });
      b.particles(18, [2.6, 1.6, 1.8], "#EAF6FF", 0.03, [0, 1.6, 0.6]);
      return b.build([0.55, 2.05, 4.7], [0.32, 2.0, 4.3], [-0.08, 1.34, -1.0], [-0.05, 1.32, -1.0], "siang");
    }
    case "B09B": {
      const b = new ShotBuilder(buildRuangDokter(), "siang");
      b.actor("dokter", 1.96, { pose: "menjelaskan", expr: "netral" }, [-0.7, 0, 0.65]);
      b.actor("bowo", 2.12, { pose: "ceramah", expr: "ngotot" }, [0.22, 0, 1.35], { bobAmp: 0.03 });
      const hp = b.add(buildHp("kesehatan", 0.58), [0.6, 1.6, 2.35], -0.25);
      b.pulse(hp, 0.06, 1.8);
      b.particles(18, [2.6, 1.6, 1.8], "#EAF6FF", 0.03, [0, 1.6, 0.6]);
      return b.build([0.35, 2.02, 4.6], [0.12, 1.97, 4.15], [0.02, 1.33, -0.9], [0.05, 1.31, -0.9], "siang");
    }
    case "B10": {
      const b = new ShotBuilder(buildJalanPagi(), "pagi");
      b.add(buildPohon(4.0), [2.35, 0, 0.4]);
      b.add(buildTanaman(1.5), [0.62, 0, 3.15]);
      b.actor("teman1", 1.96, { pose: "nasehatin", expr: "senyum" }, [0.52, 0, 0.6], { moveTo: [0.46, 0, 1.35], bobAmp: 0.035, bobHz: 0.9 });
      b.actor("bowo", 2.04, { pose: "jalanMalas", expr: "capek", phase: 0.2 }, [-0.45, 0, 0.25], { phaseFlip: true, moveTo: [-0.4, 0, 1.1], bobAmp: 0.03, bobHz: 0.75 });
      b.particles(30, [4.5, 2.6, 6], "#A8D878", 0.05, [0, 1.6, -1], 0.18);
      return b.build([-1.5, 2.0, 5.3], [-1.2, 1.95, 4.9], [0.35, 1.32, -1.9], [0.28, 1.3, -1.6], "pagi");
    }
    case "B11": {
      const b = new ShotBuilder(buildKamarBowo(), "pagi");
      b.actor("bowo", 2.58, { pose: "rebahan", expr: "santai" }, [0.0, 0, 0.7], { bobAmp: 0.012, bobHz: 0.35 });
      const sepatu = b.add(buildSepatuBerdebu(1.6), [0.5, 0.02, 2.35], -0.4);
      b.pulse(sepatu, 0.015, 0.9);
      b.particles(34, [2.8, 2.0, 2.4], "#FFE9B0", 0.035, [0.1, 1.2, 1.0], 0.12);
      return b.build([0.45, 1.62, 4.3], [0.28, 1.58, 3.95], [-0.1, 1.08, -1.0], [-0.12, 1.06, -1.0], "pagi");
    }
    case "B12": {
      const b = new ShotBuilder(buildWarungGeprek(), "siang");
      const poster = b.add(buildPosterPromo(1.12), [-0.58, 0, 1.3], 0.3);
      b.pulse(poster, 0.045, 1.7);
      b.actor("bowo", 2.1, { pose: "kagetTubuh", expr: "kaget" }, [0.36, 0, 1.3], { bobAmp: 0.035, bobHz: 0.9 });
      b.particles(30, [2.4, 1.8, 1.6], "#FFD98A", 0.045, [0, 1.7, 1.0], 0.2);
      return b.build([-0.45, 2.0, 4.6], [0.1, 1.96, 4.15], [-0.3, 1.33, -0.8], [0.05, 1.31, -0.8], "siang");
    }
    case "B13": {
      const b = new ShotBuilder(buildJalanPagi(), "pagi");
      b.add(buildPohon(4.0), [2.35, 0, 0.4]);
      b.add(buildTanaman(1.5), [0.62, 0, 3.15]);
      const poster = b.add(buildPosterPromo(1.15), [1.25, 0, 0.1], -0.45);
      b.pulse(poster, 0.03, 1.5);
      b.actor("bowo", 2.14, { pose: "lariPromo", expr: "pede", phase: 0.16 }, [-0.2, 0, 0.1], { phaseFlip: true, moveTo: [-0.05, 0, 1.9], bobAmp: 0.07, bobHz: 1.5 });
      b.particles(36, [4.5, 2.6, 6], "#A8D878", 0.05, [0, 1.6, -1], 0.2);
      return b.build([-1.45, 1.98, 5.35], [-1.05, 1.93, 4.9], [0.32, 1.32, -1.8], [0.2, 1.3, -1.2], "pagi");
    }
    case "B14": {
      const b = new ShotBuilder(buildKamarBowo(), "senja");
      b.actor("bowo", 2.62, { pose: "komentarHP", expr: "ngotot" }, [-0.38, 0, 0.7], { bobAmp: 0.014, bobHz: 0.5 });
      const hp = b.add(buildHp("kesehatan", 0.7), [0.62, 1.55, 2.4], -0.3);
      b.pulse(hp, 0.055, 1.9);
      b.particles(24, [2.7, 1.8, 2.2], "#FFD9A0", 0.032, [0, 1.4, 0.9]);
      return b.build([0.6, 2.0, 4.65], [0.38, 1.95, 4.15], [-0.22, 1.3, -1.0], [-0.25, 1.28, -1.0], "senja");
    }
    case "B15": {
      const b = new ShotBuilder(buildKamarBowo(), "senja");
      b.actor("bowo", 2.6, { pose: "komentarHP", expr: "ngotot" }, [-0.62, 0, 0.55], { bobAmp: 0.016, bobHz: 0.7 });
      const hp = b.add(buildHp("komentar", 0.9), [0.38, 1.62, 2.5], -0.18);
      b.pulse(hp, 0.04, 2.2);
      b.particles(24, [2.7, 1.8, 2.2], "#FFD9A0", 0.032, [0, 1.4, 0.9]);
      return b.build([0.45, 1.98, 4.55], [0.25, 1.94, 4.05], [-0.12, 1.3, -0.9], [-0.1, 1.29, -0.9], "senja");
    }
    case "B16": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 1.98, { pose: "nasehatin", expr: "netral" }, [-0.56, 0, 1.15]);
      b.actor("bowo", 2.06, { pose: "dudukTongkrongan", expr: "santai" }, [0.44, 0, 1.3]);
      b.actor("teman2", 1.86, { pose: "duduk", expr: "senyum" }, [0.02, 0, 0.25]);
      b.particles(22, [2.7, 1.5, 2.0], "#FFD98A", 0.035, [0, 1.5, 0.7]);
      return b.build([0.65, 2.04, 4.85], [0.4, 1.98, 4.4], [-0.12, 1.33, -1.0], [-0.08, 1.31, -1.0], "malam");
    }
    case "B17A": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.06, { pose: "dudukTongkrongan", expr: "santai" }, [-0.42, 0, 1.1]);
      b.actor("teman1", 1.96, { pose: "geleng", expr: "capek" }, [0.56, 0, 0.95]);
      b.add(buildMeja(1.55, 0.82, 0.8), [0.42, 0, 2.6], -0.1);
      const gorengan = b.add(buildGorengan(1.35), [0.28, 0.84, 2.55]);
      b.pulse(gorengan, 0.025, 1.3);
      const kopi = b.add(buildEsKopi(1.35), [0.78, 0.84, 2.7]);
      b.pulse(kopi, 0.02, 1.1);
      b.particles(26, [1.8, 1.1, 1.4], "#FFFFFF", 0.04, [0.3, 1.4, 2.1], 0.2);
      return b.build([0.5, 1.95, 4.65], [0.28, 1.9, 4.2], [-0.12, 1.28, -0.9], [-0.08, 1.26, -0.9], "malam");
    }
    case "B17B": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 2.0, { pose: "geleng", expr: "capek" }, [-0.5, 0, 1.2], { swayAmp: 0.035, bobHz: 0.6 });
      b.actor("bowo", 2.06, { pose: "minumKopi", expr: "santai" }, [0.45, 0, 1.3]);
      b.particles(22, [2.6, 1.5, 2.0], "#FFD98A", 0.035, [0, 1.5, 0.7]);
      return b.build([-0.4, 2.0, 4.65], [-0.08, 1.96, 4.2], [0.02, 1.32, -1.0], [0.05, 1.3, -1.0], "malam");
    }
    case "B18": {
      const b = new ShotBuilder(buildKamarBowo(), "malam");
      b.actor("bowo", 2.62, { pose: "tidurBerantakan", expr: "ngantuk" }, [0.02, 0, 0.65], { bobAmp: 0.01, bobHz: 0.3 });
      const alarm = b.add(buildJamAlarm(1.2), [0.52, 0.02, 1.95], -0.35);
      b.pulse(alarm, 0.04, 2.4, 0.05);
      b.particles(30, [2.8, 2.0, 2.4], "#B8C8FF", 0.035, [0, 1.5, 0.7], 0.1);
      return b.build([0.45, 1.62, 4.3], [0.28, 1.58, 3.95], [-0.08, 1.08, -1.0], [-0.1, 1.06, -1.0], "malam");
    }
    case "B19A": {
      const b = new ShotBuilder(buildKamarBowo(), "malam");
      b.actor("bowo", 2.6, { pose: "tidurBerantakan", expr: "ngantuk" }, [0.05, 0, 0.7], { bobAmp: 0.01, bobHz: 0.3 });
      const hp = b.add(buildHp("alarmTidur", 0.6), [0.44, 1.42, 2.45], -0.3);
      b.pulse(hp, 0.05, 2.0);
      b.particles(28, [2.8, 2.0, 2.4], "#B8C8FF", 0.035, [0, 1.5, 0.7], 0.1);
      return b.build([0.35, 1.6, 4.25], [0.18, 1.56, 3.9], [-0.05, 1.07, -0.9], [-0.07, 1.05, -0.9], "malam");
    }
    case "B19B": {
      const b = new ShotBuilder(buildKamarBowo(), "pagi");
      b.actor("bowo", 2.56, { pose: "rebahan", expr: "capek" }, [-0.05, 0, 0.65], { bobAmp: 0.012, bobHz: 0.35 });
      b.add(buildMeja(1.25, 0.75, 0.82), [0.98, 0, 2.35], -0.14);
      const geprek = b.add(buildAyamGeprek(1.0), [0.74, 0.86, 2.3]);
      b.pulse(geprek, 0.02, 1.2);
      const sepatu = b.add(buildSepatuBerdebu(1.5), [-0.5, 0.02, 2.35], 0.45);
      b.pulse(sepatu, 0.015, 0.9);
      b.particles(32, [2.8, 2.0, 2.4], "#FFE9B0", 0.035, [0.1, 1.2, 1.1], 0.12);
      return b.build([0.45, 1.62, 4.3], [0.28, 1.58, 3.95], [-0.1, 1.08, -1.0], [-0.12, 1.06, -1.0], "pagi");
    }
    case "B20": {
      const b = new ShotBuilder(buildRuangDokter(), "siang");
      b.actor("bowo", 2.12, { pose: "kagetTubuh", expr: "kaget" }, [0.35, 0, 1.25], { bobAmp: 0.035, bobHz: 0.9 });
      b.actor("dokter", 1.94, { pose: "menjelaskan", expr: "netral" }, [-0.7, 0, 0.6]);
      const timbangan = b.add(buildTimbangan(1.5), [-0.42, 0.02, 2.35], 0.3);
      b.pulse(timbangan, 0.02, 2.6, 0.035);
      b.particles(20, [2.6, 1.6, 1.8], "#EAF6FF", 0.03, [0, 1.6, 0.6]);
      return b.build([0.45, 2.0, 4.65], [0.22, 1.95, 4.15], [-0.02, 1.31, -0.9], [0, 1.29, -0.9], "siang");
    }
    case "B21": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 2.0, { pose: "nasehatin", expr: "senyum" }, [-0.54, 0, 1.2], { bobAmp: 0.018 });
      b.actor("bowo", 2.06, { pose: "dudukTongkrongan", expr: "netral" }, [0.45, 0, 1.3], { bobAmp: 0.014, bobHz: 0.4 });
      b.particles(22, [2.6, 1.5, 2.0], "#FFD98A", 0.035, [0, 1.5, 0.7]);
      return b.build([-0.3, 2.0, 4.7], [0.0, 1.96, 4.25], [0.0, 1.32, -1.0], [0.03, 1.3, -1.0], "malam");
    }
    case "B22A": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.08, { pose: "stand", expr: "netral" }, [-0.25, 0, 1.3], { bobAmp: 0.016, bobHz: 0.42 });
      b.actor("teman2", 1.9, { pose: "duduk", expr: "netral" }, [0.7, 0, 0.65]);
      b.add(buildMeja(1.4, 0.8, 0.8), [0.55, 0, 2.62], 0.12);
      const kopi = b.add(buildEsKopi(1.3), [0.45, 0.84, 2.57]);
      b.pulse(kopi, 0.02, 1.0);
      b.particles(22, [2.5, 1.5, 1.8], "#FFD98A", 0.035, [0, 1.5, 0.8]);
      return b.build([0.35, 2.0, 4.6], [0.12, 1.95, 4.1], [-0.12, 1.32, -0.9], [-0.14, 1.3, -0.9], "malam");
    }
    case "B22B": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.1, { pose: "dudukTongkrongan", expr: "capek" }, [0.05, 0, 1.3], { bobAmp: 0.015, bobHz: 0.4 });
      b.actor("teman1", 1.94, { pose: "geleng", expr: "capek" }, [-0.72, 0, 0.6]);
      b.add(buildMeja(1.5, 0.82, 0.8), [0.62, 0, 2.62], -0.1);
      const gorengan = b.add(buildGorengan(1.3), [0.48, 0.84, 2.57]);
      b.pulse(gorengan, 0.02, 1.1);
      const kopi = b.add(buildEsKopi(1.3), [0.9, 0.84, 2.72]);
      b.pulse(kopi, 0.02, 1.0);
      b.particles(24, [1.9, 1.2, 1.5], "#FFFFFF", 0.038, [0.4, 1.4, 2.1], 0.18);
      return b.build([0.45, 1.98, 4.65], [0.22, 1.93, 4.15], [-0.02, 1.3, -0.9], [0, 1.28, -0.9], "malam");
    }
    case "B23A": {
      const b = new ShotBuilder(buildJalanPagi(), "pagi");
      b.add(buildPohon(4.0), [2.35, 0, 0.4]);
      b.add(buildTanaman(1.5), [0.62, 0, 3.15]);
      b.actor("bowo", 2.06, { pose: "jalanMalas", expr: "senyum", phase: 0.2 }, [-0.4, 0, 0.45], { phaseFlip: true, moveTo: [-0.36, 0, 1.5], bobAmp: 0.04, bobHz: 0.95 });
      b.actor("teman1", 1.96, { pose: "nasehatin", expr: "senyum" }, [0.55, 0, 0.35], { moveTo: [0.48, 0, 1.3], bobAmp: 0.035, bobHz: 0.95 });
      b.particles(32, [4.5, 2.6, 6], "#FFE9B0", 0.045, [0, 1.7, -1], 0.18);
      return b.build([-1.5, 1.98, 5.3], [-1.2, 1.93, 4.9], [0.35, 1.32, -1.9], [0.28, 1.3, -1.5], "pagi");
    }
    case "B23B": {
      const b = new ShotBuilder(buildJalanPagi(), "pagi");
      b.add(buildPohon(4.0), [2.35, 0, 0.4]);
      b.add(buildTanaman(1.5), [0.62, 0, 3.15]);
      b.actor("bowo", 2.1, { pose: "jalanMalas", expr: "senyum", phase: 0.65 }, [-0.2, 0, 0.8], { phaseFlip: true, moveTo: [-0.1, 0, 1.95], bobAmp: 0.045, bobHz: 1.0 });
      b.particles(36, [4.5, 2.8, 6], "#FFE9B0", 0.05, [0, 1.8, -1], 0.22);
      return b.build([-1.35, 1.95, 5.25], [-0.95, 1.9, 4.85], [0.3, 1.31, -1.7], [0.18, 1.3, -1.2], "pagi");
    }
    case "B24A": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.08, { pose: "ceramah", expr: "senyum" }, [-0.42, 0, 1.35], { bobAmp: 0.028 });
      b.actor("teman1", 1.96, { pose: "nasehatin", expr: "senyum" }, [0.52, 0, 1.15]);
      b.actor("teman2", 1.86, { pose: "duduk", expr: "senyum" }, [0.05, 0, 0.3]);
      b.particles(28, [2.8, 1.7, 2.2], "#FFD98A", 0.04, [0, 1.6, 0.8], 0.16);
      return b.build([0.6, 2.04, 4.9], [0.38, 1.98, 4.45], [-0.1, 1.34, -1.0], [-0.06, 1.32, -1.0], "malam");
    }
    case "B24B": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 2.0, { pose: "nasehatin", expr: "netral" }, [-0.56, 0, 1.2]);
      b.actor("bowo", 2.1, { pose: "dudukTongkrongan", expr: "pede" }, [0.44, 0, 1.35], { bobAmp: 0.026 });
      b.particles(24, [2.7, 1.6, 2.0], "#FFD98A", 0.038, [0, 1.55, 0.8], 0.15);
      return b.build([-0.38, 2.0, 4.7], [-0.05, 1.96, 4.25], [0.02, 1.33, -1.0], [0.05, 1.31, -1.0], "malam");
    }
    case "B24C": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.16, { pose: "ceramah", expr: "pede" }, [-0.22, 0, 1.4], { bobAmp: 0.032, bobHz: 0.75 });
      b.actor("teman1", 1.94, { pose: "nasehatin", expr: "senyum" }, [0.7, 0, 0.75]);
      const hp = b.add(buildHp("komentar", 0.62), [0.6, 1.55, 2.45], -0.28);
      b.pulse(hp, 0.06, 2.0);
      b.particles(34, [2.7, 1.9, 2.0], "#FFD98A", 0.045, [0, 1.7, 0.9], 0.2);
      return b.build([0.35, 2.0, 4.6], [0.12, 1.95, 4.05], [-0.12, 1.34, -0.8], [-0.14, 1.32, -0.8], "malam");
    }
    case "B25": {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.12, { pose: "ceramah", expr: "pede" }, [-0.4, 0, 1.2], { bobAmp: 0.026 });
      b.actor("teman1", 1.94, { pose: "nasehatin", expr: "senyum" }, [0.56, 0, 1.0]);
      b.actor("teman2", 1.86, { pose: "duduk", expr: "senyum" }, [0.08, 0, 0.25]);
      b.particles(36, [3.0, 2.0, 2.4], "#FFD98A", 0.045, [0, 1.7, 0.8], 0.18);
      return b.build([0.55, 2.05, 4.95], [0.35, 2.0, 4.5], [-0.1, 1.36, -1.1], [-0.06, 1.34, -1.1], "malam");
    }
    default: {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("bowo", 2.05, { pose: "stand", expr: "pede" }, [0, 0, 1.2]);
      return b.build(CAM_IN, CAM_IN, TGT_IN, TGT_IN, "malam");
    }
  }
}

const shotAt = (f: number) =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  // Shot dibangun malas (lazy) saat pertama aktif lalu di-cache dan
  // visibility ditoggle. Tidak pernah unmount: unmount akan membuat
  // R3F dispose geometry/material/texture bersama antar shot.
  // Lazy penting supaya still satu frame tidak membangun 34 shot.
  const cacheRef = useRef<Map<string, BuiltShot>>(new Map());
  const cache = cacheRef.current;
  if (!cache.has(shot.id)) cache.set(shot.id, buildShot(shot));
  const built = cache.get(shot.id)!;
  const { camera, scene } = useThree();
  cache.forEach((b, id) => {
    b.group.visible = id === shot.id;
  });
  const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
  const t = (frame - shot.a) / FPS;
  const camPos = new THREE.Vector3(...lerp3(built.camFrom, built.camTo, glide(u)));
  const target = new THREE.Vector3(...lerp3(built.tgtFrom, built.tgtTo, glide(u)));
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = built.fov;
  cam.position.copy(camPos);
  cam.lookAt(target);
  cam.updateProjectionMatrix();
  scene.background = new THREE.Color(
    built.tod === "malam" ? PAL.night : built.tod === "senja" ? "#F2A65A" : PAL.skyPagiLow,
  );
  scene.fog = null;
  built.update(t, u);
  return (
    <>
      {[...cache.entries()].map(([id, b]) => (
        <primitive key={id} object={b.group} />
      ))}
    </>
  );
};

const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/^"|[,?.!"]+$/g, "");
  const size = Math.min(96, Math.floor(560 / (Math.max(word.length, 1) * 0.6)));
  const stroke = Math.max(4, Math.round(size * 0.06));
  const drop = Math.max(5, Math.round(size * 0.08));
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 1382,
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      <div
        style={{
          color: "#FFFFFF",
          textAlign: "center",
          maxWidth: 1020,
          padding: "0 16px",
          whiteSpace: "nowrap",
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: 1,
          WebkitTextStroke: `${stroke}px #0B0B0B`,
          paintOrder: "stroke fill",
          textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const start = SHOTS[SHOTS.length - 1].a;
  if (f < start) return null;
  const opacity = clamp01((f - start) / 15);
  const titleStyle: React.CSSProperties = {
    color: "#FFFFFF",
    fontFamily: '"Poppins", sans-serif',
    fontWeight: 800,
    textAlign: "center",
    WebkitTextStroke: "6px #0B0B0B",
    paintOrder: "stroke fill",
    textShadow: "7px 7px 0 #0B0B0B",
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11, opacity }}>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, padding: "0 70px" }}>
        <div style={{ ...titleStyle, fontSize: 92, lineHeight: 1.14 }}>
          Self-Love Katanya,
          <br />
          Tapi Kok Anti Sehat?
        </div>
      </div>
      <div style={{ position: "absolute", top: 1330, left: 0, right: 0, padding: "0 70px" }}>
        <div style={{ ...titleStyle, fontSize: 58, lineHeight: 1.3 }}>
          Di tongkrongan kalian ada Bowo juga nggak?
          <br />
          Tulis di komentar!
        </div>
        <div
          style={{
            ...titleStyle,
            fontSize: 64,
            letterSpacing: 10,
            marginTop: 54,
            color: PAL.mustardLight,
          }}
        >
          INFOIN AJA
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BowoSelfLove: React.FC = () => {
  const [handle] = useState(() => delayRender("Loading Poppins font Bowo"));
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    document.fonts
      .load('800 100px "Poppins"')
      .then(finish)
      .catch(finish);
    return () => {
      done = true;
    };
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: PAL.night }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{
          antialias: true,
          stencil: false,
          powerPreference: "high-performance",
          toneMappingExposure: 1.12,
        }}
        camera={{ fov: 50, near: 0.1, far: 220 }}
      >
        <Inner />
      </ThreeCanvas>
      <WordSub />
      <EndCard />
    </AbsoluteFill>
  );
};
