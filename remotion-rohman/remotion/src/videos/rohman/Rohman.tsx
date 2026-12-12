// Rohman.tsx - Produksi "Rohman motivator" (INFOIN AJA).
// Perbaikan langsung keluhan wowo pada Bowo ("karakternya kaya gada
// animasi, kaya cuma gambar doang"): karakter artikulasi nyata dari
// assets/characters.ts, bagian tubuh terpisah dengan pivot bahu, siku,
// pinggul, lutut, leher, digerakkan fungsi gestur deterministik per
// frame plus napas fase beda, kedip seeded, reaction delay, dan
// follow-through. Bukan billboard bob/sway.
// Gaya interior ruangan sungguhan Bowo/Nama Indonesia: dinding
// mengisi frame, balok langit-langit, lantai bawah kamera, jendela,
// rak, lampu gantung, karpet, meja foreground, kamera dekat, hero
// besar. Vertikal 1080x1920, 30 fps, timing terkunci timing.ts.
// Subtitle Full Ricks satu kata sekitar 72 persen dari atas, Poppins
// ExtraBold 96px, putih outline hitam tebal, tanpa pill.
// Audio mengikuti pola Bowo: tidak ada komponen Audio di komposisi,
// final_mix.wav dirakit dari parts dan dimux ffmpeg di job assemble
// workflow full. Tanpa em dash, tanpa en dash, tanpa brand/logo/URL.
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
  applyPose,
  buildCangkir,
  buildCermin,
  buildDompet,
  buildEtalaseKosong,
  buildGlobe,
  buildJalanPagi,
  buildHp,
  buildJamAlarm,
  buildKalender,
  buildKamarRohman,
  buildLaptop,
  buildLights,
  buildMeja,
  buildMejaUpload,
  buildMikrofon,
  buildPapanVisi,
  buildPartikel,
  buildRuangPodcast,
  buildSky,
  buildTongkronganMalam,
  buildTumpukanKertas,
  buildWarungKopi,
  buildRig,
  gesturePose,
  type CharacterId,
  type Expression,
  type Gesture,
  type TimeOfDay,
} from "../../../../assets/index";
import { FPS, SHOTS, TOTAL_FRAMES, WORDS, type ShotDef } from "./timing";

export const ROHMAN_FRAMES = TOTAL_FRAMES;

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
  /** Aktor artikulasi: gestur per beat + napas + kedip + follow
   *  through + reaction delay. moveTo untuk jalan melintasi ruang. */
  actor(
    id: CharacterId,
    heightM: number,
    gesture: Gesture,
    expr: Expression,
    pos: V3,
    o: {
      seed?: number;
      hand?: "open" | "point" | "fist";
      rotY?: number;
      rotZ?: number;
      delay?: number;
      moveFrom?: V3;
    } = {},
  ) {
    const rig = buildRig(id, heightM, {
      expr,
      seed: o.seed ?? 1,
      hand: o.hand ?? (gesture === "ceramah" || gesture === "nunjuk" ||
        gesture === "tunjukKamera" || gesture === "dudukCeramah" ? "point" : "open"),
    });
    rig.group.position.set(...pos);
    rig.group.rotation.y = o.rotY ?? 0;
    if (o.rotZ) rig.group.rotation.z = o.rotZ;
    this.group.add(rig.group);
    const delay = o.delay ?? 0;
    this.updaters.push((t, u) => {
      const tr = Math.max(0, t - delay);
      const pose = gesturePose(gesture, tr, u);
      const lag = gesturePose(gesture, Math.max(0, tr - 0.09), u);
      applyPose(rig, pose, lag, tr, heightM);
      if (o.moveFrom) {
        const g = glide(u);
        rig.group.position.x = lerp(o.moveFrom[0], pos[0], g);
        rig.group.position.z = lerp(o.moveFrom[2], pos[2], g);
      }
    });
    return rig.group;
  }
  /** Partikel hidup: uap kopi, debu cahaya, kunang tongkrongan. */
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
        const cyc = ((t * 0.35 + i * 0.37) % 1);
        attr.setY(i, base[i * 3 + 1] + cyc * rise * 3);
        attr.setX(i, base[i * 3] + Math.sin(t * 0.9 + i) * 0.1);
      }
      attr.needsUpdate = true;
    });
    return p;
  }
  /** Prop berdenyut atau bergetar (HP, alarm, dompet). */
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
  /** Globe berputar pelan. */
  spinGlobe(obj: THREE.Group, speed = 0.4) {
    const ball = obj.userData.ball as THREE.Group;
    this.updaters.push((t) => { ball.rotation.y = t * speed; });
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

// Kamera indoor baku: di dalam ruang, dekat, hero besar di atas 40
// persen frame. Suffix A/B/C scene sama, kamera digeser.
const CAM: Record<string, [V3, V3, V3, V3]> = {
  A: [[0.4, 2.0, 4.7], [0.16, 1.95, 4.25], [-0.12, 1.32, -0.9], [-0.1, 1.3, -0.9]],
  B: [[-0.5, 2.02, 4.6], [-0.2, 1.96, 4.15], [0.05, 1.32, -0.8], [0.02, 1.3, -0.8]],
  C: [[0.62, 1.92, 4.45], [0.34, 1.88, 4.05], [-0.2, 1.28, -0.8], [-0.18, 1.27, -0.8]],
  "": [[0.4, 2.0, 4.7], [0.16, 1.95, 4.25], [-0.12, 1.32, -0.9], [-0.1, 1.3, -0.9]],
};

function tongkrongan(b: ShotBuilder) {
  // meja foreground + cangkir beruap: dunia hidup dari detik pertama
  b.add(buildMeja(1.5, 0.82, 0.8), [0.55, 0, 2.65], -0.1);
  const cup = b.add(buildCangkir(1.25), [0.38, 0.84, 2.58]);
  b.pulse(cup, 0.015, 0.9);
  b.particles(12, [0.5, 0.5, 0.5], "#FFFFFF", 0.02, [0.38, 1.15, 2.58], 0.16);
  b.particles(18, [2.7, 1.6, 2.0], "#FFD98A", 0.022, [0, 1.5, 0.7]);
}

function buildShot(shot: ShotDef): BuiltShot {
  const base = shot.id.replace(/[ABC]$/, "");
  const suffix = shot.id.slice(base.length);
  const [camFrom, camTo, tgtFrom, tgtTo] = CAM[suffix] ?? CAM[""];
  switch (base) {
    case "R01": { // hook tongkrongan ceramah
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.12, "dudukCeramah", "pede", [-0.42, 0.32, 1.3], { seed: 11 });
      b.actor("teman1", 1.94, "dudukReaksi", "netral", [0.58, 0.3, 1.05], { seed: 23, delay: 0.32 });
      b.actor("teman2", 1.86, "duduk", "senyum", [0.05, 0.3, 0.25], { seed: 37, delay: 0.4 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R02": { // kamar upload HP
      const b = new ShotBuilder(buildMejaUpload(), "pagi");
      b.actor("rohman", 2.1, "ketikHp", "pede", [-0.3, 0, 1.15], { seed: 11, hand: "fist" });
      const hp = b.add(buildHp("upload", 0.72), [0.52, 1.55, 2.45], -0.25);
      b.pulse(hp, 0.045, 1.7);
      b.particles(22, [2.6, 1.9, 2.0], "#FFE9B0", 0.03, [0, 1.4, 0.6]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "pagi");
    }
    case "R03": { // dompet kosong angkat bahu
      const b = new ShotBuilder(buildKamarRohman(), "siang");
      b.actor("rohman", 2.1, "angkatBahu", "ragu", [-0.28, 0, 1.15], { seed: 11 });
      const dompet = b.add(buildDompet(1.25), [0.52, 0.62, 2.3], -0.2);
      b.pulse(dompet, 0.03, 1.3);
      b.particles(20, [2.6, 1.9, 2.0], "#FFE9B0", 0.03, [0, 1.4, 0.6]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "siang");
    }
    case "R04": { // ketik kata bijak pagi
      const b = new ShotBuilder(buildKamarRohman(), "pagi");
      b.actor("rohman", 2.12, "ketikHp", "senyum", [-0.32, 0, 1.2], { seed: 11, hand: "fist" });
      const hp = b.add(buildHp("kataBijak", 0.74), [0.5, 1.52, 2.45], -0.22);
      b.pulse(hp, 0.04, 1.5);
      b.particles(26, [2.6, 2.0, 2.0], "#FFE9B0", 0.032, [0, 1.45, 0.6]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "pagi");
    }
    case "R05": { // ceramah papan disiplin di tongkrongan
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.12, "ceramah", "pede", [-0.38, 0, 1.3], { seed: 11 });
      b.actor("teman1", 1.9, "dudukReaksi", "netral", [0.72, 0.3, 0.7], { seed: 23, delay: 0.34 });
      b.add(buildPapanVisi(0.95), [1.05, 0, 0.35], -0.45);
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R06": { // tidur alarm lima kali tangan menekan
      const b = new ShotBuilder(buildKamarRohman(), "malam");
      b.actor("rohman", 1.74, "tidur", "ngantuk", [1.02, 0.6, 0.72], { seed: 11, rotZ: 1.42 });
      const alarm = b.add(buildJamAlarm(1.15), [-0.5, 0.42, 2.05], 0.3);
      b.pulse(alarm, 0.05, 2.4, 0.06);
      b.particles(26, [2.8, 2.0, 2.2], "#B8C8FF", 0.033, [0, 1.5, 0.7], 0.1);
      return b.build([0.45, 1.85, 4.55], [0.22, 1.8, 4.1], [-0.05, 1.15, -0.9], [-0.08, 1.12, -0.9], "malam");
    }
    case "R07": { // nonton podcast angguk
      const b = new ShotBuilder(buildRuangPodcast(), "senja");
      b.actor("rohman", 2.08, "angguk", "senyum", [-0.25, 0, 1.2], { seed: 11 });
      const hp = b.add(buildHp("podcast", 0.66), [0.58, 1.5, 2.4], -0.25);
      b.pulse(hp, 0.035, 1.2);
      b.particles(20, [2.6, 1.8, 2.0], "#FFD9A0", 0.03, [0, 1.4, 0.6]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "senja");
    }
    case "R08": { // dada membusung satu level
      const b = new ShotBuilder(buildKamarRohman(), "pagi");
      b.actor("rohman", 2.16, "dadaBusung", "pede", [-0.1, 0, 1.25], { seed: 11 });
      b.particles(34, [2.4, 2.2, 1.8], "#FFD98A", 0.045, [-0.05, 1.6, 0.8], 0.24);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "pagi");
    }
    case "R09": { // tongkrongan mindset investasi
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.1, "dudukCeramah", "pede", [-0.4, 0.32, 1.3], { seed: 11 });
      b.actor("teman2", 1.88, "geleng", "capek", [0.62, 0.3, 0.95], { seed: 37, delay: 0.35 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R10": { // bentang tangan kerajaan bisnis papan visi
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.12, "bentang", "pede", [-0.3, 0, 1.3], { seed: 11 });
      b.add(buildPapanVisi(1.05), [1.02, 0, 0.45], -0.42);
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R11": { // teman cerita naik jabatan
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 2.0, "dudukCeramah", "senyum", [-0.45, 0.32, 1.25], { seed: 23 });
      b.actor("rohman", 2.06, "dudukReaksi", "netral", [0.55, 0.3, 1.1], { seed: 11, delay: 0.3 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R12": { // kibas jangan terlena
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.14, "kibas", "ngantuk", [-0.3, 0, 1.3], { seed: 11 });
      b.actor("teman1", 1.9, "duduk", "capek", [0.68, 0.3, 0.8], { seed: 23, delay: 0.38 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R13": { // nguap jam sebelum dua belas
      const b = new ShotBuilder(buildKamarRohman(), "malam");
      b.actor("rohman", 2.1, "nguap", "nguap", [-0.28, 0, 1.2], { seed: 11 });
      const hp = b.add(buildHp("alarmTidur", 0.68), [0.55, 1.5, 2.42], -0.25);
      b.pulse(hp, 0.04, 1.6);
      b.particles(24, [2.7, 1.9, 2.1], "#B8C8FF", 0.032, [0, 1.45, 0.6], 0.1);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R14": { // teman kerja laptop Rohman komentari
      const b = new ShotBuilder(buildWarungKopi(), "siang");
      b.actor("teman1", 1.96, "dudukKetik", "netral", [-0.42, 0.3, 1.05], { seed: 23, hand: "fist" });
      b.actor("rohman", 2.1, "komentari", "pede", [0.5, 0, 1.3], { seed: 11, delay: 0.28 });
      b.add(buildMeja(1.25, 0.78, 0.82), [-0.42, 0, 2.35], 0.12);
      b.add(buildLaptop("riset", 1.25), [-0.42, 0.86, 2.3], 0.1);
      b.particles(18, [0.5, 0.5, 0.5], "#FFFFFF", 0.032, [0.75, 1.1, 2.5], 0.15);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "siang");
    }
    case "R15": { // nunjuk jangan budak korporat
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.14, "nunjuk", "pede", [-0.32, 0, 1.35], { seed: 11 });
      b.actor("teman2", 1.88, "angkatAlis", "kaget", [0.65, 0.3, 0.85], { seed: 37, delay: 0.34 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R16": { // bentang bisnis sendiri di tongkrongan
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.12, "bentang", "pede", [-0.32, 0, 1.3], { seed: 11 });
      b.actor("teman2", 1.88, "angkatAlis", "kaget", [0.7, 0.3, 0.8], { seed: 37, delay: 0.34 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R17": { // teman tanya Rohman diam kedip
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("teman1", 2.0, "nunjuk", "netral", [-0.52, 0, 1.2], { seed: 23 });
      b.actor("rohman", 2.08, "diam", "ragu", [0.48, 0, 1.3], { seed: 11, delay: 0.4 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R18": { // laptop riset kosong ketik pura-pura di tongkrongan
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.06, "dudukKetik", "netral", [-0.3, 0.3, 1.1], { seed: 11, hand: "fist" });
      b.add(buildMeja(1.45, 0.8, 0.84), [0.35, 0, 2.5], -0.08);
      b.add(buildLaptop("riset", 1.55), [0.35, 0.88, 2.42], -0.05);
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R19": { // kalender dua tahun dompet
      const b = new ShotBuilder(buildKamarRohman(), "siang");
      b.actor("rohman", 2.1, "angkatBahu", "capek", [-0.35, 0, 1.2], { seed: 11 });
      b.add(buildKalender(1.35), [0.62, 1.8, 0.75], -0.28);
      const dompet = b.add(buildDompet(1.45), [0.5, 0.55, 2.4], -0.15);
      b.pulse(dompet, 0.025, 1.1);
      b.particles(20, [2.6, 1.9, 2.0], "#FFE9B0", 0.03, [0, 1.4, 0.6]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "siang");
    }
    case "R20": { // etalase meja kosong produk pelanggan di kamar
      const b = new ShotBuilder(buildKamarRohman(), "siang");
      b.actor("rohman", 2.1, "angkatBahu", "ragu", [-0.45, 0, 1.25], { seed: 11 });
      b.add(buildEtalaseKosong(0.82), [0.85, 0, 1.05], -0.32);
      b.particles(22, [2.5, 1.9, 1.9], "#FFE9B0", 0.033, [0, 1.5, 0.7]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "siang");
    }
    case "R21": { // globe peta visi internasional di kamar
      const b = new ShotBuilder(buildKamarRohman(), "siang");
      b.actor("rohman", 2.12, "bentang", "pede", [-0.35, 0, 1.3], { seed: 11 });
      const globe = b.add(buildGlobe(1.05), [0.66, 0.42, 1.55], -0.2);
      b.spinGlobe(globe as THREE.Group, 0.5);
      b.particles(26, [2.6, 2.0, 2.0], "#FFE9B0", 0.035, [0, 1.55, 0.7], 0.18);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "siang");
    }
    case "R22": { // papan coretan seribu teori di tongkrongan
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.12, "ceramah", "pede", [-0.38, 0, 1.3], { seed: 11 });
      b.add(buildPapanVisi(1.05, true), [0.95, 0, 0.5], -0.4);
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R23": { // tumpukan kertas angkat bahu proses
      const b = new ShotBuilder(buildKamarRohman(), "senja");
      b.actor("rohman", 2.1, "angkatBahu", "senyum", [-0.32, 0, 1.2], { seed: 11 });
      b.add(buildMeja(1.4, 0.8, 0.84), [0.5, 0, 2.55], -0.1);
      const kertas = b.add(buildTumpukanKertas(1.15), [0.48, 0.88, 2.45]);
      b.pulse(kertas, 0.018, 0.8);
      b.particles(20, [2.6, 1.8, 2.0], "#FFD9A0", 0.03, [0, 1.4, 0.6]);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "senja");
    }
    case "R24": { // jalan langkah panjang jalan pagi pekerja
      const b = new ShotBuilder(buildJalanPagi(), "pagi");
      b.actor("rohman", 2.12, "jalan", "pede", [0.55, 0, 1.35], {
        seed: 11, moveFrom: [-0.75, 0, 0.75],
      });
      b.actor("teman1", 1.92, "jalan", "senyum", [-0.62, 0, 0.95], { seed: 23, delay: 0.2, moveFrom: [-1.25, 0, 0.45] });
      b.particles(30, [4.5, 2.6, 6], "#FFE9B0", 0.045, [0, 1.7, -1], 0.18);
      return b.build([-1.35, 1.85, 4.9], [-1.1, 1.8, 4.55], [0.3, 1.22, -1.7], [0.24, 1.2, -1.4], "pagi");
    }
    case "R25": { // kaki ragu langkah pertama
      const b = new ShotBuilder(buildKamarRohman(), "pagi");
      b.actor("rohman", 2.12, "raguLangkah", "ragu", [-0.15, 0, 1.3], { seed: 11 });
      b.particles(24, [2.6, 2.0, 2.0], "#FFE9B0", 0.032, [0, 1.45, 0.6]);
      return b.build([0.35, 1.75, 4.5], [0.14, 1.7, 4.1], [-0.12, 1.1, -0.8], [-0.1, 1.08, -0.8], "pagi");
    }
    case "R26": { // cermin potensi angguk di tongkrongan
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.1, "cerminAngguk", "pede", [-0.4, 0, 1.25], { seed: 11 });
      b.add(buildCermin(1.15), [0.72, 0, 0.95], -0.32);
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R27": { // ceramah tongkrongan mengajari sukses
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.12, "dudukCeramah", "pede", [-0.42, 0.32, 1.3], { seed: 11 });
      b.actor("teman1", 1.92, "geleng", "capek", [0.6, 0.3, 0.95], { seed: 23, delay: 0.36 });
      b.actor("teman2", 1.86, "dudukReaksi", "netral", [0.02, 0.3, 0.25], { seed: 37, delay: 0.42 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R28": { // meja tongkrongan kosong menoleh
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.08, "menoleh", "netral", [-0.35, 0, 1.2], { seed: 11 });
      b.add(buildMeja(1.5, 0.82, 0.84), [0.55, 0, 2.55], -0.08);
      const mic = b.add(buildMikrofon(1.3), [0.75, 0.88, 2.45], -0.6);
      b.pulse(mic, 0.012, 0.7);
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R29": { // CTA nunjuk kamera teman reaksi
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.16, "tunjukKamera", "pede", [-0.32, 0, 1.4], { seed: 11 });
      b.actor("teman1", 1.94, "tepukMeja", "senyum", [0.62, 0.3, 0.95], { seed: 23, delay: 0.3 });
      b.actor("teman2", 1.86, "angkatAlis", "kaget", [0.05, 0.3, 0.25], { seed: 37, delay: 0.4 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
    case "R30": { // end card
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.1, "dudukCeramah", "senyum", [-0.42, 0.32, 1.15], { seed: 11 });
      b.actor("teman1", 1.92, "dudukReaksi", "senyum", [0.56, 0.3, 0.95], { seed: 23, delay: 0.32 });
      b.actor("teman2", 1.86, "duduk", "senyum", [0.05, 0.3, 0.2], { seed: 37, delay: 0.4 });
      tongkrongan(b);
      return b.build([0.55, 2.05, 4.95], [0.35, 2.0, 4.5], [-0.1, 1.34, -1.0], [-0.06, 1.32, -1.0], "malam");
    }
    default: {
      const b = new ShotBuilder(buildTongkronganMalam(), "malam");
      b.actor("rohman", 2.1, "ceramah", "pede", [0, 0, 1.2], { seed: 11 });
      tongkrongan(b);
      return b.build(camFrom, camTo, tgtFrom, tgtTo, "malam");
    }
  }
}

const shotAt = (f: number) =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

const Inner: React.FC<{ staticCam: boolean }> = ({ staticCam }) => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  // Shot dibangun malas saat pertama aktif lalu di-cache dan
  // visibility ditoggle. Tidak pernah unmount supaya R3F tidak
  // dispose geometry/material/texture bersama antar shot.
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
  const camPos = staticCam
    ? new THREE.Vector3(...built.camFrom)
    : new THREE.Vector3(...lerp3(built.camFrom, built.camTo, glide(u)));
  if (!staticCam) {
    // kamera bernapas: micro-drift halus, bukan jitter
    camPos.x += Math.sin(t * 0.9) * 0.012;
    camPos.y += Math.sin(t * 0.7 + 1.3) * 0.01;
  }
  const target = staticCam
    ? new THREE.Vector3(...built.tgtFrom)
    : new THREE.Vector3(...lerp3(built.tgtFrom, built.tgtTo, glide(u)));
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
        <div style={{ ...titleStyle, fontSize: 88, lineHeight: 1.14 }}>
          Nasihatnya Motivator,
          <br />
          Hidupnya Masih Riset?
        </div>
      </div>
      <div style={{ position: "absolute", top: 1330, left: 0, right: 0, padding: "0 70px" }}>
        <div style={{ ...titleStyle, fontSize: 58, lineHeight: 1.3 }}>
          Di tongkrongan kalian ada Rohman juga nggak?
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

export const RohmanMotivator: React.FC<{ staticCam?: boolean }> = ({
  staticCam = false,
}) => {
  const [handle] = useState(() => delayRender("Loading Poppins font Rohman"));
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
        <Inner staticCam={staticCam} />
      </ThreeCanvas>
      {!staticCam && <WordSub />}
      {!staticCam && <EndCard />}
    </AbsoluteFill>
  );
};
