// Environment 3D BARU (library v2): kamar, warung/kafe, teras+jajan kampung,
// dapur. Tiap set 3 lapis, bayangan, key hangat + fill dingin, partikel udara,
// palet 5 warna. Semua geometry dari kode, tanpa GLB, tanpa gambar AI.
import * as THREE from "three";
import { PAL } from "./palette";
import {
  mat, matTex, box, cyl, sph, cone, buildPohon, buildPisang, buildRumput,
  buildLampuGantung, buildPartikel, buildAwan, buildGelasKopi, buildKopiMahal,
  buildMenuKafe, buildKalender, buildKuitansiStack, buildMotor, buildSumur,
} from "./props3d";
import {
  texWoodFloor, texPlaster, texTiles, texDirt, texGrass, texRoof,
  texBlanket, texBamboo, texPosterSenja, texClock,
} from "./textures";

export type TimeOfDay = "pagi" | "siang" | "senja" | "malam";

/** Langit gradien kubah + matahari/bulan + awan. */
export function buildSky(tod: TimeOfDay) {
  const g = new THREE.Group();
  const cols: Record<TimeOfDay, [string, string]> = {
    pagi: ["#7FB8D9", "#F7E3BC"],
    siang: ["#5FA8D3", "#CDEAF5"],
    senja: [PAL.skyDuskTop, PAL.skyDuskLow],
    malam: ["#171C2E", "#3B3355"],
  };
  const [top, low] = cols[tod];
  const c = document.createElement("canvas");
  c.width = 16; c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top); grad.addColorStop(0.72, low); grad.addColorStop(1, low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(60, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }),
  );
  g.add(dome);
  if (tod === "senja" || tod === "pagi") {
    const sun = sph(2.2, new THREE.MeshBasicMaterial({ color: "#FFE3A3", fog: false }), -18, 7, -42);
    sun.castShadow = false;
    g.add(sun);
  }
  if (tod === "malam") {
    const moon = sph(1.5, new THREE.MeshBasicMaterial({ color: "#F3E9D2", fog: false }), 16, 18, -44);
    moon.castShadow = false;
    g.add(moon);
    g.add(buildPartikel(160, [70, 26, 10], "#FFFFFF", 0.14));
    g.children[g.children.length - 1].position.set(0, 14, -40);
  }
  const cloudColor = tod === "senja" ? "#F2B8C6" : tod === "malam" ? "#4A4468" : "#FFFFFF";
  const cloudPos: [number, number, number, number][] = [
    [-14, 13, -38, 2.6], [10, 16, -42, 3.2], [22, 11, -36, 2.1], [-24, 17, -44, 3.6],
  ];
  for (const [x, y, z, s] of cloudPos) {
    const cl = buildAwan(s, cloudColor);
    cl.position.set(x, y, z);
    g.add(cl);
  }
  return g;
}

/** Key hangat + fill dingin + ambient rendah, bayangan lembut. */
export function buildLights(tod: TimeOfDay) {
  const g = new THREE.Group();
  const keyColor = tod === "malam" ? "#FFB84D" : tod === "senja" ? "#FF9A5C" : "#FFE0B0";
  const key = new THREE.DirectionalLight(keyColor, tod === "malam" ? 1.5 : 2.6);
  key.position.set(tod === "senja" ? -7 : 5, 8, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  key.shadow.camera.far = 32;
  key.shadow.bias = -0.0004;
  const fill = new THREE.DirectionalLight(tod === "malam" ? "#5A6BA8" : "#A8C8E8", 0.9);
  fill.position.set(-6, 4, 6);
  const amb = new THREE.AmbientLight("#FFF2DC", tod === "malam" ? 0.4 : 0.62);
  const rim = new THREE.DirectionalLight("#FFD9A0", 1.1);
  rim.position.set(0, 5, -8);
  g.add(key, fill, amb, rim);
  return g;
}

function windowUnit(w: number, h: number, curtainColor = PAL.orange) {
  const g = new THREE.Group();
  const frameM = mat("#6E4630", 0.85);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ color: "#FFE9C4", emissive: "#FFD9A0", emissiveIntensity: 0.55, roughness: 0.4 }));
  g.add(glass);
  g.add(box(w + 0.14, 0.09, 0.09, frameM, 0, h / 2 + 0.04, 0.02));
  g.add(box(w + 0.14, 0.09, 0.09, frameM, 0, -h / 2 - 0.04, 0.02));
  g.add(box(0.09, h + 0.14, 0.09, frameM, -w / 2 - 0.04, 0, 0.02));
  g.add(box(0.09, h + 0.14, 0.09, frameM, w / 2 + 0.04, 0, 0.02));
  g.add(box(0.06, h, 0.06, frameM, 0, 0, 0.03));
  g.add(box(w, 0.06, 0.06, frameM, 0, 0, 0.03));
  // gorden bergelombang dua sisi
  for (const s of [-1, 1]) {
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, h + 0.16, 10, 1),
      new THREE.MeshStandardMaterial({ color: curtainColor, roughness: 0.95, side: THREE.DoubleSide }));
    const pos = cur.geometry.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      pos.setZ(v, Math.sin(pos.getX(v) * 22) * 0.035);
    }
    cur.geometry.computeVertexNormals();
    cur.position.set(s * w * 0.36, 0.02, 0.09);
    cur.castShadow = true;
    g.add(cur);
  }
  const rod = cyl(0.025, 0.025, w + 0.4, mat("#8A6E4A", 0.5, 0.4), 0, h / 2 + 0.16, 0.1);
  rod.rotation.z = Math.PI / 2;
  g.add(rod);
  return g;
}

function clockOnWall() {
  const g = new THREE.Group();
  const rim = cyl(0.3, 0.3, 0.06, mat(PAL.wood, 0.8), 0, 0, 0, 32);
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32),
    new THREE.MeshStandardMaterial({ map: texClock(), roughness: 0.7 }));
  face.position.z = 0.035;
  g.add(rim, face);
  return g;
}

function posterOnWall() {
  const g = new THREE.Group();
  g.add(box(0.72, 0.96, 0.04, mat("#4A3423", 0.85)));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.88),
    new THREE.MeshStandardMaterial({ map: texPosterSenja(), roughness: 0.85 }));
  face.position.z = 0.025;
  g.add(face);
  return g;
}

/** ENV_KAMAR: kamar Ujangkeju padat detail. Asal di tengah lantai, dinding belakang z=-2.6. */
export function buildKamar() {
  const g = new THREE.Group();
  const floor = box(7.4, 0.12, 6.4, matTex(texWoodFloor(3, 3), 0.85), 0, -0.06, 0.4);
  floor.castShadow = false;
  const wallB = box(7.4, 4.4, 0.18, matTex(texPlaster("#F0E4C8", 2, 1), 0.95), 0, 2.2, -2.7);
  const wallL = box(0.18, 4.4, 6.4, matTex(texPlaster("#EAD9B8", 2, 1), 0.95), -3.6, 2.2, 0.4);
  const wallR = box(0.18, 4.4, 6.4, matTex(texPlaster("#EAD9B8", 2, 1), 0.95), 3.6, 2.2, 0.4);
  const wainscot = box(7.4, 1.05, 0.06, matTex(texWoodFloor(4, 1), 0.9), 0, 0.52, -2.58);
  g.add(floor, wallB, wallL, wallR, wainscot);
  // jendela + berkas cahaya
  const win = windowUnit(1.5, 1.7);
  win.position.set(-1.9, 2.35, -2.58);
  g.add(win);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.4),
    new THREE.MeshBasicMaterial({ color: "#FFE0B0", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  shaft.position.set(-1.55, 1.45, -1.5);
  shaft.rotation.set(0.72, 0.18, 0.1);
  g.add(shaft);
  // kasur lantai + selimut berantakan + bantal + guling
  const bed = new THREE.Group();
  bed.add(box(2.5, 0.34, 1.7, mat("#7A4A3A", 0.95), 0, 0.17, 0));
  const blanket = box(2.3, 0.14, 1.5, matTex(texBlanket(), 0.98), 0.05, 0.4, 0.02);
  blanket.rotation.y = 0.05;
  const blanketFold = box(1.1, 0.16, 1.3, matTex(texBlanket(), 0.98), -0.55, 0.5, -0.05);
  blanketFold.rotation.set(0.06, 0.28, 0.05);
  const pillow = sph(0.42, mat("#FFF6E0", 0.98), -0.85, 0.5, -0.35, 1.25, 0.42, 0.8);
  const bolster = cyl(0.17, 0.17, 0.95, mat("#C96A5A", 0.98), 0.75, 0.5, 0.42);
  bolster.rotation.z = Math.PI / 2; bolster.rotation.y = 0.2;
  bed.add(blanket, blanketFold, pillow, bolster);
  bed.position.set(-1.35, 0, -1.35);
  bed.rotation.y = 0.04;
  g.add(bed);
  // meja belajar + kursi + lampu + buku + kuitansi
  const desk = new THREE.Group();
  desk.add(box(1.7, 0.08, 0.85, matTex(texWoodFloor(1, 1), 0.8), 0, 0.92, 0));
  for (const [x, z] of [[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]] as const) {
    desk.add(box(0.08, 0.92, 0.08, mat(PAL.wood, 0.9), x, 0.46, z));
  }
  desk.add(box(0.62, 0.34, 0.78, mat("#7A5A38", 0.9), 0.5, 0.7, 0));
  const bookCols = [PAL.red, PAL.leaf, "#2E5E8A", PAL.orange];
  bookCols.forEach((c, i) => {
    const b = box(0.07, 0.42, 0.3, mat(c, 0.9), -0.68 + i * 0.085, 1.17, -0.16);
    b.rotation.z = i === 3 ? -0.22 : 0;
    desk.add(b);
  });
  const lampBase = cyl(0.11, 0.13, 0.05, mat(PAL.ink, 0.6), 0.62, 0.99, -0.2);
  const lampArm = cyl(0.025, 0.025, 0.55, mat(PAL.ink, 0.6), 0.56, 1.26, -0.2);
  lampArm.rotation.z = 0.35;
  const lampShade = cone(0.17, 0.2, mat(PAL.orange, 0.55), 0.42, 1.52, -0.2);
  lampShade.rotation.z = 0.7;
  const lampBulb = sph(0.055, new THREE.MeshStandardMaterial({
    color: "#FFE9B0", emissive: "#FFB84D", emissiveIntensity: 1.8,
  }), 0.36, 1.46, -0.2);
  desk.add(lampBase, lampArm, lampShade, lampBulb);
  const kuit = buildKuitansiStack(9);
  kuit.position.set(0.05, 0.96, 0.12);
  desk.add(kuit);
  desk.position.set(2.1, 0, -1.9);
  g.add(desk);
  const chair = new THREE.Group();
  chair.add(box(0.55, 0.07, 0.52, mat(PAL.wood, 0.9), 0, 0.58, 0));
  chair.add(box(0.55, 0.62, 0.06, mat(PAL.wood, 0.9), 0, 1.0, 0.26));
  for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]] as const) {
    chair.add(box(0.06, 0.58, 0.06, mat("#6E4630", 0.9), x, 0.29, z));
  }
  const towel = box(0.4, 0.55, 0.04, mat("#7A9A6B", 0.98), 0.05, 1.02, 0.31);
  towel.rotation.x = 0.06;
  chair.add(towel);
  chair.position.set(2.05, 0, -0.95);
  chair.rotation.y = Math.PI + 0.25;
  g.add(chair);
  // rak dinding + kalender + jam + poster
  const shelf = box(1.6, 0.07, 0.34, mat(PAL.wood, 0.9), 1.35, 2.62, -2.45);
  g.add(shelf);
  for (let i = 0; i < 5; i++) {
    g.add(box(0.08, 0.4, 0.26, mat(bookCols[i % 4], 0.9), 0.78 + i * 0.1, 2.86, -2.45));
  }
  g.add(cyl(0.11, 0.09, 0.24, mat(PAL.orange, 0.7), 1.85, 2.78, -2.45));
  g.add(sph(0.16, mat(PAL.leaf, 0.95), 1.85, 3.02, -2.45, 1, 0.8, 1));
  const kal = buildKalender();
  kal.position.set(0.15, 2.3, -2.56);
  g.add(kal);
  const clk = clockOnWall();
  clk.position.set(2.85, 3.15, -2.56);
  g.add(clk);
  const poster = posterOnWall();
  poster.position.set(-3.48, 2.5, -0.6);
  poster.rotation.y = Math.PI / 2;
  g.add(poster);
  // gantungan baju + kipas berdiri
  const rack = new THREE.Group();
  rack.add(cyl(0.035, 0.035, 1.9, mat("#6E4630", 0.9), -0.55, 0.95, 0));
  rack.add(cyl(0.035, 0.035, 1.9, mat("#6E4630", 0.9), 0.55, 0.95, 0));
  const barTop = cyl(0.03, 0.03, 1.2, mat("#6E4630", 0.9), 0, 1.88, 0);
  barTop.rotation.z = Math.PI / 2;
  rack.add(barTop);
  const shirtCols = ["#3E6B7A", "#C96A5A", "#E8DCC0"];
  shirtCols.forEach((c, i) => {
    const sh = box(0.44, 0.72, 0.05, mat(c, 0.98), -0.36 + i * 0.36, 1.42, 0);
    sh.rotation.z = (i - 1) * 0.04;
    rack.add(sh);
  });
  rack.position.set(-3.05, 0, 0.9);
  rack.rotation.y = Math.PI / 2 - 0.15;
  g.add(rack);
  const fan = new THREE.Group();
  fan.add(cyl(0.26, 0.3, 0.07, mat("#3A4A63", 0.6), 0, 0.04, 0));
  fan.add(cyl(0.04, 0.04, 1.25, mat("#3A4A63", 0.6), 0, 0.66, 0));
  const fanHead = new THREE.Group();
  const cage = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 10, 40), mat("#8A93A6", 0.4, 0.6));
  fanHead.add(cage);
  for (let i = 0; i < 3; i++) {
    const blade = sph(0.3, mat("#B9C4D6", 0.5), 0, 0.16, 0, 0.55, 1, 0.12);
    const holder = new THREE.Group();
    holder.add(blade);
    holder.rotation.z = i * Math.PI * 2 / 3;
    fanHead.add(holder);
  }
  fanHead.add(sph(0.09, mat("#3A4A63", 0.6), 0, 0, 0.04));
  fanHead.position.set(0, 1.42, 0);
  fan.add(fanHead);
  fan.position.set(3.0, 0, 0.55);
  fan.rotation.y = -0.5;
  g.add(fan);
  // karpet + tumpukan baju + kardus
  const rug = cyl(0.82, 0.82, 0.03, mat("#8A4A3A", 0.98), 0.55, 0.015, 0.95, 36);
  const rugIn = cyl(0.6, 0.6, 0.034, mat("#C96A5A", 0.98), 0.55, 0.017, 0.95, 36);
  const rugCore = cyl(0.36, 0.36, 0.038, mat("#E8DCC0", 0.98), 0.55, 0.019, 0.95, 36);
  g.add(rugCore);
  g.add(rug, rugIn);
  g.add(box(0.62, 0.5, 0.62, mat("#B98D5A", 0.95), -2.9, 0.25, 2.0));
  g.add(box(0.5, 0.42, 0.5, mat("#A87E4E", 0.95), -2.85, 0.71, 1.95));
  g.add(sph(0.34, mat("#5A7A9A", 0.98), 2.9, 0.16, 1.9, 1.2, 0.55, 1));
  g.add(sph(0.28, mat("#D9C9A3", 0.98), 2.55, 0.13, 2.15, 1.15, 0.5, 1));
  const lamp = buildLampuGantung(0.85);
  lamp.position.set(0.2, 4.35, -0.4);
  g.add(lamp);
  g.add(buildPartikel(70, [6, 2.6, 5], "#FFE9B0", 0.03));
  return g;
}

/** ENV_WARUNG: warung kopi; kafe=true redress jadi kafe kekinian generik. */
export function buildWarung(kafe = false) {
  const g = new THREE.Group();
  const floor = box(8.4, 0.12, 6.8, matTex(texTiles("#E8DCC0", kafe ? "#3E6B7A" : "#7A9A6B", 5, 4), 0.7), 0, -0.06, 0.3);
  floor.castShadow = false;
  const wallB = box(8.4, 4.6, 0.18, matTex(texPlaster(kafe ? "#EFE6D2" : "#F0DFB8", 2, 1), 0.95), 0, 2.3, -2.9);
  const wallL = box(0.18, 4.6, 6.8, matTex(texPlaster("#EAD9B8", 2, 1), 0.95), -4.1, 2.3, 0.3);
  g.add(floor, wallB, wallL);
  // balok atap
  for (let i = 0; i < 4; i++) {
    g.add(box(8.4, 0.16, 0.2, mat("#5E4230", 0.9), 0, 4.15, -2.4 + i * 1.7));
  }
  // etalase kaca + rak toples
  const counter = new THREE.Group();
  counter.add(box(3.4, 1.05, 0.95, matTex(texWoodFloor(2, 1), 0.85), 0, 0.52, 0));
  counter.add(box(3.55, 0.08, 1.05, mat("#6E4630", 0.8), 0, 1.09, 0));
  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 0.8),
    new THREE.MeshStandardMaterial({ color: "#DFF2FA", transparent: true, opacity: 0.28, roughness: 0.12 }));
  glassCase.position.set(-0.45, 1.44, 0);
  counter.add(glassCase);
  counter.add(box(2.3, 0.06, 0.86, mat("#6E4630", 0.8), -0.45, 1.78, 0));
  for (const px of [-1.52, 0.62]) for (const pz of [-0.38, 0.38]) {
    counter.add(box(0.05, 0.66, 0.05, mat("#6E4630", 0.8), px, 1.45, pz));
  }
  counter.add(box(2.1, 0.04, 0.7, mat("#B9AE94", 0.7), -0.45, 1.16, 0));
  // gorengan di etalase
  for (let i = 0; i < 10; i++) {
    counter.add(sph(0.09, mat(i % 2 ? "#D9A04A" : "#B97F35", 0.85),
      -1.35 + (i % 5) * 0.42, 1.22 + Math.floor(i / 5) * 0.16, (i % 3 - 1) * 0.18, 1.15, 0.7, 0.9));
  }
  const kettle = new THREE.Group();
  kettle.add(sph(0.21, mat("#D3DCE8", 0.35, 0.55), 0, 0.18, 0, 1, 0.9, 1));
  const kHandle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 24, Math.PI), mat("#3A2E22", 0.8));
  kHandle.position.set(0, 0.34, 0); kettle.add(kHandle);
  const spout = cyl(0.03, 0.05, 0.3, mat("#D3DCE8", 0.35, 0.55), 0.22, 0.3, 0);
  spout.rotation.z = -0.7;
  kettle.add(spout);
  kettle.position.set(1.25, 1.13, 0.1);
  counter.add(kettle);
  counter.position.set(-1.7, 0, -2.15);
  g.add(counter);
  // rak dinding toples + gelas
  for (const y of [2.35, 3.05]) {
    g.add(box(3.6, 0.07, 0.4, mat(PAL.wood, 0.9), -1.7, y, -2.62));
    for (let i = 0; i < 6; i++) {
      const jarCols = ["#D9A04A", "#C96A5A", "#7A9A6B", "#E8DCC0"];
      const jar = cyl(0.13, 0.13, 0.34, mat(jarCols[(i + (y > 2.6 ? 1 : 0)) % 4], 0.55),
        -3.15 + i * 0.58, y + 0.21, -2.62);
      const lid = cyl(0.14, 0.14, 0.05, mat(PAL.red, 0.6), -3.15 + i * 0.58, y + 0.4, -2.62);
      g.add(jar, lid);
    }
  }
  // papan menu / poster / jam
  if (kafe) {
    const menu = buildMenuKafe();
    menu.position.set(2.9, 0, -2.2);
    menu.rotation.y = -0.12;
    g.add(menu);
  } else {
    const poster = posterOnWall();
    poster.position.set(2.6, 2.7, -2.78);
    g.add(poster);
    const menu = buildMenuKafe();
    menu.scale.setScalar(0.82);
    menu.position.set(3.45, 0, -1.5);
    menu.rotation.y = -0.35;
    g.add(menu);
  }
  const clk = clockOnWall();
  clk.position.set(0.9, 3.5, -2.78);
  g.add(clk);
  // meja utama + bangku + gelas kopi
  const table = new THREE.Group();
  if (kafe) {
    table.add(cyl(0.78, 0.78, 0.07, mat("#FFF6E0", 0.55), 0, 0.98, 0, 36));
    table.add(cyl(0.06, 0.06, 0.95, mat(PAL.ink, 0.5, 0.4), 0, 0.48, 0));
    table.add(cyl(0.4, 0.44, 0.05, mat(PAL.ink, 0.5, 0.4), 0, 0.03, 0, 28));
    const kopi = buildKopiMahal();
    kopi.position.set(0.34, 1.02, 0.18);
    table.add(kopi);
    const kopi2 = buildKopiMahal();
    kopi2.position.set(-0.4, 1.02, -0.12);
    table.add(kopi2);
  } else {
    table.add(box(3.0, 0.09, 1.15, matTex(texWoodFloor(2, 1), 0.8), 0, 0.96, 0));
    table.add(box(3.0, 0.52, 0.08, matTex(texWoodFloor(3, 1), 0.9), 0, 0.66, 0.54));
    table.add(box(3.0, 0.07, 0.1, mat(PAL.orange, 0.8), 0, 0.95, 0.54));
    for (const [x, z] of [[-1.4, -0.48], [1.4, -0.48], [-1.4, 0.48], [1.4, 0.48]] as const) {
      table.add(box(0.1, 0.96, 0.1, mat("#5E4230", 0.9), x, 0.48, z));
    }
    for (const x of [-1.05, -0.35, 0.42, 1.1]) {
      const gl = buildGelasKopi();
      gl.position.set(x, 1.005, (x * 7 % 0.4) - 0.15);
      table.add(gl);
    }
    const kuit = buildKuitansiStack(6);
    kuit.position.set(0.85, 1.005, 0.28);
    table.add(kuit);
  }
  table.position.set(0.55, 0, 0.55);
  g.add(table);
  // bangku panjang + kursi plastik
  const bench = box(2.7, 0.08, 0.42, mat(PAL.wood, 0.9), 0.55, 0.52, -0.42);
  g.add(bench);
  for (const x of [-0.6, 1.7]) g.add(box(0.09, 0.52, 0.38, mat("#5E4230", 0.9), x, 0.26, -0.42));
  for (const [x, z, c] of [[-1.5, 1.15, "#2E5E8A"], [2.5, 1.25, PAL.red], [3.1, 0.1, "#2E5E8A"]] as const) {
    const stool = new THREE.Group();
    stool.add(box(0.52, 0.07, 0.5, mat(c, 0.6), 0, 0.55, 0));
    stool.add(box(0.52, 0.55, 0.06, mat(c, 0.6), 0, 0.92, -0.24));
    for (const [lx, lz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]] as const) {
      stool.add(box(0.06, 0.55, 0.06, mat(c, 0.6), lx, 0.27, lz));
    }
    stool.position.set(x, 0, z);
    stool.rotation.y = x * 0.4;
    g.add(stool);
  }
  // lampu gantung x3 + tanaman + jendela samping
  for (const x of [-2.2, 0.4, 2.8]) {
    const lamp = buildLampuGantung(0.75);
    lamp.position.set(x, 4.15, -0.6);
    g.add(lamp);
  }
  const win = windowUnit(1.4, 1.6, PAL.leaf);
  win.position.set(-4.0, 2.5, 0.8);
  win.rotation.y = Math.PI / 2;
  g.add(win);
  for (const [x, z] of [[-3.6, 2.6], [3.7, 2.4], [3.8, -2.4]] as const) {
    g.add(cyl(0.26, 0.2, 0.42, mat("#B05A3A", 0.9), x, 0.21, z));
    g.add(sph(0.42, mat(PAL.leaf, 0.95), x, 0.72, z, 1, 0.85, 1));
    g.add(sph(0.3, mat("#5E8A48", 0.95), x + 0.24, 0.92, z + 0.1, 1, 0.85, 1));
  }
  g.add(buildPartikel(60, [7, 2.8, 5], "#FFE9B0", 0.03));
  return g;
}

/** ENV_TERAS: fasad rumah, teras, pagar bambu, jalan kampung, rumah tetangga. */
export function buildTeras(tod: TimeOfDay = "siang") {
  const g = new THREE.Group();
  // tanah + jalan
  const grass = box(26, 0.1, 20, matTex(texGrass(8, 6), 1), 0, -0.08, -2);
  grass.castShadow = false;
  const road = box(26, 0.08, 3.4, matTex(texDirt(8, 2), 1), 0, -0.02, 4.6);
  road.castShadow = false;
  g.add(grass, road);
  // rumah utama
  const house = new THREE.Group();
  house.add(box(7.6, 3.6, 0.24, matTex(texPlaster("#F3E3BC", 2, 1), 0.95), 0, 1.8, -3.1));
  house.add(box(7.6, 1.0, 0.1, mat("#7A9A6B", 0.95), 0, 0.5, -2.95));
  const roof = box(8.6, 0.16, 3.4, matTex(texRoof(5, 2), 0.9), 0, 4.15, -2.2);
  roof.rotation.x = 0.42;
  const roofBack = box(8.6, 0.16, 2.6, matTex(texRoof(5, 2), 0.9), 0, 4.3, -4.2);
  roofBack.rotation.x = -0.42;
  house.add(roof, roofBack);
  house.add(box(8.7, 0.22, 0.24, mat("#5E4230", 0.9), 0, 3.62, -0.78));
  for (const x of [-3.4, 3.4]) house.add(cyl(0.09, 0.11, 3.6, mat(PAL.wood, 0.9), x, 1.8, -0.85));
  // pintu + jendela
  const door = box(1.05, 2.3, 0.1, mat("#5E7A4A", 0.85), -1.7, 1.15, -2.95);
  house.add(door);
  house.add(box(0.8, 0.7, 0.05, mat("#4A6339", 0.85), -1.7, 1.72, -2.89));
  house.add(sph(0.055, mat("#C9A227", 0.35, 0.8), -1.32, 1.12, -2.86));
  const win1 = windowUnit(1.35, 1.45);
  win1.position.set(0.7, 2.15, -2.95);
  const win2 = windowUnit(1.1, 1.3, PAL.leaf);
  win2.position.set(2.75, 2.1, -2.95);
  house.add(win1, win2);
  // lantai teras ubin + tangga
  const porch = box(7.8, 0.22, 2.5, matTex(texTiles("#E8DCC0", "#8A5A3A", 6, 2), 0.75), 0, 0.11, -1.75);
  house.add(porch);
  house.add(box(1.6, 0.14, 0.5, mat("#B9AE94", 0.95), -1.7, 0.07, -0.35));
  // kursi teras + meja kecil + gelas
  const benchT = new THREE.Group();
  benchT.add(box(1.9, 0.09, 0.55, mat(PAL.wood, 0.9), 0, 0.55, 0));
  for (const by of [0.82, 1.04, 1.26]) benchT.add(box(1.9, 0.13, 0.06, mat(PAL.wood, 0.9), 0, by, -0.27));
  for (const bx of [-0.88, 0.88]) benchT.add(box(0.08, 0.85, 0.07, mat("#5E4230", 0.9), bx, 0.95, -0.27));
  for (const x of [-0.85, 0.85]) benchT.add(box(0.09, 0.55, 0.5, mat("#5E4230", 0.9), x, 0.27, 0));
  benchT.position.set(2.35, 0.22, -2.35);
  house.add(benchT);
  const sideTable = cyl(0.09, 0.13, 0.6, mat("#5E4230", 0.9), 1.15, 0.52, -2.3);
  const sideTop = cyl(0.36, 0.36, 0.06, matTex(texWoodFloor(1, 1), 0.85), 1.15, 0.85, -2.3, 28);
  house.add(sideTable, sideTop);
  const gl = buildGelasKopi();
  gl.position.set(1.15, 0.88, -2.3);
  house.add(gl);
  g.add(house);
  // pagar bambu + gerbang
  const fenceM = matTex(texBamboo(6, 1), 0.95);
  const fenceL = box(4.6, 1.05, 0.08, fenceM, -4.6, 0.52, 1.55);
  const fenceR = box(4.6, 1.05, 0.08, fenceM, 4.6, 0.52, 1.55);
  g.add(fenceL, fenceR);
  for (const x of [-6.8, -2.35, 2.35, 6.8]) {
    g.add(cyl(0.07, 0.08, 1.3, mat("#6E5A38", 0.95), x, 0.65, 1.55));
    g.add(sph(0.1, mat(PAL.wood, 0.9), x, 1.34, 1.55));
  }
  const gate = box(1.7, 0.95, 0.06, matTex(texBamboo(2, 1), 0.95), 1.45, 0.48, 1.7);
  gate.rotation.y = -0.5;
  g.add(gate);
  // jalan setapak batu
  for (let i = 0; i < 4; i++) {
    const stone = cyl(0.33, 0.37, 0.09, mat("#9A8A72", 0.98), -0.4 + Math.sin(i * 2.2) * 0.25, 0.045, 0.4 + i * 0.85, 9);
    g.add(stone);
  }
  // motor di teras (hilang setelah P24, diganti bekas parkir di scene)
  const motor = buildMotor();
  motor.position.set(-3.15, 0.22, -1.55);
  motor.rotation.y = 0.22;
  motor.name = "PROP_MOTOR_PARKIR";
  g.add(motor);
  // sumur + pohon + pisang + rumput + pot bunga
  const sumur = buildSumur();
  sumur.position.set(5.6, 0, -0.6);
  g.add(sumur);
  const pohon = buildPohon(4.2);
  pohon.position.set(-5.9, 0, -1.4);
  g.add(pohon);
  const pohon2 = buildPohon(3.4, "#5E8A48");
  pohon2.position.set(7.6, 0, 2.2);
  g.add(pohon2);
  const pisang = buildPisang(3.0);
  pisang.position.set(4.9, 0, -2.6);
  g.add(pisang);
  const pisang2 = buildPisang(2.5);
  pisang2.position.set(-4.9, 0, 0.6);
  g.add(pisang2);
  for (const [x, z] of [[-3.2, 1.0], [3.1, 0.9], [-6.4, 2.6], [6.6, 0.4], [0.8, 2.2]] as const) {
    const r = buildRumput(7, 0.65);
    r.position.set(x, 0, z);
    g.add(r);
  }
  for (const [x, z] of [[-3.55, -0.75], [3.55, -0.75], [-2.75, -0.7]] as const) {
    g.add(cyl(0.24, 0.18, 0.4, mat("#B05A3A", 0.9), x, 0.42, z));
    g.add(sph(0.36, mat(PAL.leaf, 0.95), x, 0.82, z, 1, 0.85, 1));
    for (let i = 0; i < 5; i++) {
      g.add(sph(0.05, mat(i % 2 ? PAL.orange : PAL.red, 0.7),
        x + Math.sin(i * 2.5) * 0.3, 0.95 + (i % 3) * 0.1, z + Math.cos(i * 2.5) * 0.28));
    }
  }
  // jemuran
  const line = cyl(0.012, 0.012, 3.6, mat("#E8E0CC", 0.9), -5.6, 2.15, 1.9);
  line.rotation.z = Math.PI / 2;
  g.add(line);
  const clothCols = ["#E8DCC0", "#7A9A6B", "#C96A5A", "#3E6B7A"];
  clothCols.forEach((c, i) => {
    const cloth = box(0.62, 0.8, 0.04, mat(c, 0.98), -6.9 + i * 0.85, 1.72, 1.9);
    cloth.rotation.z = (i % 2 ? 1 : -1) * 0.05;
    g.add(cloth);
  });
  // rumah tetangga latar + gunung
  const neighbor = (x: number, z: number, wall: string, s: number) => {
    const h = new THREE.Group();
    h.add(box(4.6, 2.7, 0.24, matTex(texPlaster(wall, 1, 1), 0.95), 0, 1.35, 0));
    const r1 = box(5.4, 0.14, 2.4, matTex(texRoof(4, 2), 0.9), 0, 3.15, 0.55);
    r1.rotation.x = 0.45;
    h.add(r1);
    h.add(box(0.85, 1.9, 0.1, mat("#5E4230", 0.9), -1.0, 0.95, 0.16));
    const w = windowUnit(0.95, 1.05, PAL.leaf);
    w.position.set(1.05, 1.7, 0.14);
    h.add(w);
    h.position.set(x, 0, z);
    h.scale.setScalar(s);
    return h;
  };
  g.add(neighbor(-10.5, -3.4, "#EAD9B8", 1));
  g.add(neighbor(10.8, -3.8, "#DCE4D2", 1.1));
  g.add(neighbor(-13.5, 1.5, "#F0DFB8", 0.9));
  const mountM = mat(tod === "senja" || tod === "malam" ? "#4A4468" : "#6E8AA8", 1);
  const mount1 = cone(9, 7, mountM, -16, 3.2, -30);
  const mount2 = cone(12, 9, mountM, 14, 4.2, -34);
  mount1.castShadow = mount2.castShadow = false;
  g.add(mount1, mount2);
  // tiang listrik + kabel
  g.add(cyl(0.09, 0.12, 6.4, mat("#5E4A38", 0.95), 8.6, 3.2, 3.4));
  g.add(box(1.5, 0.09, 0.09, mat("#5E4A38", 0.95), 8.6, 5.9, 3.4));
  const wirePts = [new THREE.Vector3(-14, 6.4, 3.2), new THREE.Vector3(-3, 5.5, 3.35),
    new THREE.Vector3(8.6, 5.95, 3.4), new THREE.Vector3(18, 6.6, 3.2)];
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 32, 0.02, 6),
    mat(PAL.ink, 0.8),
  );
  g.add(wire);
  g.add(buildPartikel(tod === "malam" || tod === "senja" ? 80 : 55, [13, 3, 8],
    tod === "malam" ? "#FFE98A" : "#FFF3D0", tod === "malam" ? 0.055 : 0.032));
  return g;
}

/** ENV_DAPUR: dapur rumah ibu. */
export function buildDapur() {
  const g = new THREE.Group();
  const floor = box(7.6, 0.12, 6.2, matTex(texTiles("#E8DCC0", "#B98D5A", 5, 4), 0.75), 0, -0.06, 0.3);
  floor.castShadow = false;
  const wallB = box(7.6, 4.4, 0.18, matTex(texPlaster("#EFDCB4", 2, 1), 0.95), 0, 2.2, -2.6);
  const wallL = box(0.18, 4.4, 6.2, matTex(texPlaster("#EAD9B8", 2, 1), 0.95), -3.7, 2.2, 0.3);
  g.add(floor, wallB, wallL);
  const win = windowUnit(1.6, 1.6, PAL.leaf);
  win.position.set(1.9, 2.5, -2.48);
  g.add(win);
  // pintu dapur (ibu muncul di sini)
  g.add(box(1.1, 2.5, 0.12, mat("#4A3423", 0.9), -2.5, 1.25, -2.5));
  g.add(box(0.92, 2.32, 0.06, mat("#FFE9C4", 0.9), -2.5, 1.16, -2.44));
  const doorLeaf = box(0.95, 2.35, 0.07, mat("#6E8A52", 0.88), -1.78, 1.18, -2.2);
  doorLeaf.rotation.y = 0.65;
  g.add(doorLeaf);
  // meja kompor + panci + api + uap (sprite)
  const stove = new THREE.Group();
  stove.add(box(2.3, 0.95, 0.95, matTex(texTiles("#DCE4D2", "#7A9A6B", 3, 1), 0.7), 0, 0.48, 0));
  stove.add(box(2.4, 0.07, 1.02, mat("#4A4A52", 0.5), 0, 0.99, 0));
  for (const x of [-0.55, 0.55]) {
    stove.add(cyl(0.3, 0.3, 0.04, mat("#23262E", 0.6), x, 1.05, 0, 28));
  }
  const flame = cone(0.2, 0.3, new THREE.MeshStandardMaterial({
    color: "#5AA8E8", emissive: "#2E7AD9", emissiveIntensity: 1.4, transparent: true, opacity: 0.9,
  }), -0.55, 1.2, 0);
  stove.add(flame);
  const pot = cyl(0.36, 0.32, 0.4, mat("#CBD6E2", 0.38, 0.5), -0.55, 1.42, 0, 28);
  const potLid = cyl(0.37, 0.37, 0.06, mat("#9AA6B8", 0.3, 0.8), -0.5, 1.65, 0.04, 28);
  potLid.rotation.z = 0.14;
  stove.add(pot, potLid);
  const wok = sph(0.4, mat("#3A3A42", 0.45, 0.6), 0.55, 1.18, 0, 1, 0.42, 1);
  const wokFood = sph(0.34, mat("#D9A04A", 0.85), 0.55, 1.26, 0, 1, 0.3, 1);
  stove.add(wok, wokFood);
  for (let i = 0; i < 5; i++) {
    const steam = sph(0.13 + i * 0.03, new THREE.MeshStandardMaterial({
      color: "#FFFFFF", transparent: true, opacity: 0.2 - i * 0.028, roughness: 1,
    }), -0.55 + Math.sin(i * 1.8) * 0.09, 1.85 + i * 0.24, 0, 1, 1.25, 1);
    steam.castShadow = false;
    stove.add(steam);
  }
  stove.position.set(1.55, 0, -1.95);
  g.add(stove);
  // rak piring + peralatan gantung
  const rack = new THREE.Group();
  rack.add(box(1.7, 0.07, 0.4, mat(PAL.wood, 0.9), 0, 0, 0));
  rack.add(box(1.7, 0.07, 0.4, mat(PAL.wood, 0.9), 0, 0.62, 0));
  for (let i = 0; i < 5; i++) {
    const plate = cyl(0.21, 0.13, 0.045, mat(i % 2 ? "#FFFDF6" : "#BFD8C9", 0.4), -0.62 + i * 0.31, 0.24, 0, 24);
    plate.rotation.x = -1.25;
    rack.add(plate);
    rack.add(cyl(0.1, 0.085, 0.16, mat(["#C96A5A", "#3E6B7A", "#E8C93A"][i % 3], 0.55), -0.62 + i * 0.31, 0.74, 0));
  }
  rack.position.set(-0.55, 2.05, -2.38);
  g.add(rack);
  const rail = cyl(0.02, 0.02, 1.8, mat("#8A93A6", 0.4, 0.7), 2.9, 2.85, -2.42);
  rail.rotation.z = Math.PI / 2;
  g.add(rail);
  for (let i = 0; i < 4; i++) {
    const x = 2.25 + i * 0.44;
    g.add(cyl(0.015, 0.015, 0.3, mat("#6E4630", 0.9), x, 2.68, -2.42));
    if (i % 2 === 0) g.add(cyl(0.16, 0.1, 0.06, mat("#B9C4D6", 0.35, 0.8), x, 2.46, -2.42, 20));
    else g.add(box(0.2, 0.3, 0.04, mat(PAL.wood, 0.9), x, 2.42, -2.42));
  }
  // meja makan kecil + kursi + tudung saji + rice cooker generik
  const table = new THREE.Group();
  table.add(cyl(0.85, 0.85, 0.07, matTex(texWoodFloor(1, 1), 0.8), 0, 0.92, 0, 32));
  table.add(cyl(0.07, 0.07, 0.9, mat("#5E4230", 0.9), 0, 0.46, 0));
  const cover = sph(0.5, new THREE.MeshStandardMaterial({
    color: "#7FC4A8", transparent: true, opacity: 0.55, roughness: 0.6,
  }), -0.22, 0.98, 0.1, 1, 0.62, 1);
  table.add(cover);
  table.add(sph(0.07, mat(PAL.orange, 0.7), -0.22, 1.32, 0.1));
  const cooker = cyl(0.2, 0.22, 0.3, mat("#FFF6E0", 0.5), 0.48, 1.11, -0.25, 24);
  const cookerBand = cyl(0.215, 0.215, 0.07, mat(PAL.orange, 0.6), 0.48, 1.02, -0.25, 24);
  const cookerLid = sph(0.2, mat("#E8DCC0", 0.5), 0.48, 1.26, -0.25, 1, 0.45, 1);
  table.add(cooker, cookerBand, cookerLid);
  const gl = buildGelasKopi();
  gl.position.set(0.42, 0.955, 0.38);
  table.add(gl);
  table.position.set(-0.7, 0, 0.65);
  g.add(table);
  for (const [x, z, ry] of [[-1.85, 0.7, 1.4], [0.5, 0.85, -1.5], [-0.7, 1.85, 3.1]] as const) {
    const ch = new THREE.Group();
    ch.add(box(0.52, 0.07, 0.5, mat(PAL.wood, 0.9), 0, 0.56, 0));
    ch.add(box(0.52, 0.58, 0.06, mat(PAL.wood, 0.9), 0, 0.95, -0.25));
    for (const [lx, lz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]] as const) {
      ch.add(box(0.06, 0.56, 0.06, mat("#5E4230", 0.9), lx, 0.28, lz));
    }
    ch.position.set(x, 0, z);
    ch.rotation.y = ry;
    g.add(ch);
  }
  // tikar + keranjang sayur + galon
  const mat1 = box(2.2, 0.03, 1.5, mat("#C9A86B", 0.98), 1.9, 0.015, 0.9);
  g.add(mat1);
  const basket = cyl(0.34, 0.26, 0.36, mat("#A87E4E", 0.95), 2.7, 0.18, 1.6, 18);
  g.add(basket);
  for (let i = 0; i < 6; i++) {
    g.add(sph(0.11, mat(i % 2 ? PAL.leaf : "#C96A3A", 0.8),
      2.7 + Math.sin(i * 2.4) * 0.17, 0.42, 1.6 + Math.cos(i * 2.4) * 0.17));
  }
  const gallon = cyl(0.24, 0.24, 0.62, new THREE.MeshStandardMaterial({
    color: "#7FC4E8", transparent: true, opacity: 0.75, roughness: 0.25,
  }), -3.05, 0.62, 1.7, 24);
  g.add(box(0.55, 0.32, 0.55, mat("#3A4A63", 0.7), -3.05, 0.16, 1.7));
  g.add(gallon);
  const clk = clockOnWall();
  clk.position.set(0.55, 3.55, -2.48);
  g.add(clk);
  const lamp = buildLampuGantung(0.8);
  lamp.position.set(-0.4, 4.35, 0.2);
  g.add(lamp);
  g.add(buildPartikel(55, [6, 2.6, 5], "#FFE9B0", 0.03));
  return g;
}
