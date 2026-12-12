// Prop 3D "Rohman motivator" (adaptasi pola Bowo plus prop baru): semua geometry dari kode three.js,
// tanpa GLB, tanpa gambar AI, tanpa brand atau logo.
import * as THREE from "three";
import { PAL } from "./palette";
import { screenTexture, type ScreenId } from "./screens";
import { texPosterPromo, texWoodFloor, texPapanVisi, texPapanCoretan, texKalender, texPetaDunia } from "./textures";

export const mat = (color: string, rough = 0.85, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
export const matTex = (tex: THREE.Texture, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ map: tex, roughness: rough });
export function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
export function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
export function sph(r: number, m: THREE.Material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
export function cone(r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** HP casing merah cabai dengan layar generik. Origin di tengah bodi. */
export function buildHp(screen: ScreenId = "komentar", h = 0.36) {
  const g = new THREE.Group();
  const w = h * 0.5;
  const body = box(w, h, 0.035, mat(PAL.chili, 0.45), 0, 0, 0);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.9, h * 0.94),
    new THREE.MeshStandardMaterial({
      map: screenTexture(screen), roughness: 0.3,
      emissive: "#FFFFFF", emissiveMap: screenTexture(screen), emissiveIntensity: 0.55,
    }),
  );
  face.position.z = 0.02;
  const cam = cyl(0.016, 0.016, 0.012, mat(PAL.ink, 0.35), -w * 0.32, h * 0.4, -0.022);
  cam.rotation.x = Math.PI / 2;
  g.add(body, face, cam);
  return g;
}

/** Es kopi gula aren: gelas plastik bening, lapisan gula gelap di
 *  bawah, kopi, susu, es batu, sedotan merah. Origin di dasar gelas. */
export function buildEsKopi(scale = 1) {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#FFFFFF", transparent: true, opacity: 0.28, roughness: 0.15, side: THREE.DoubleSide,
  });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.26, 28, 1, true), glassMat);
  glass.position.y = 0.13;
  const bottom = cyl(0.062, 0.058, 0.015, glassMat, 0, 0.008, 0, 28);
  const gula = cyl(0.066, 0.058, 0.055, mat("#4A2C14", 0.35), 0, 0.04, 0, 28);
  const kopi = cyl(0.074, 0.066, 0.075, mat("#8A5A34", 0.35), 0, 0.105, 0, 28);
  const susu = cyl(0.082, 0.074, 0.095, mat("#F3E0BC", 0.4), 0, 0.19, 0, 28);
  const lid = cyl(0.09, 0.09, 0.022, new THREE.MeshStandardMaterial({
    color: "#FFFFFF", transparent: true, opacity: 0.65, roughness: 0.3,
  }), 0, 0.27, 0, 28);
  const straw = cyl(0.011, 0.011, 0.34, mat(PAL.chili, 0.5), 0.035, 0.34, 0, 12);
  straw.rotation.z = -0.22;
  g.add(glass, bottom, gula, kopi, susu, lid, straw);
  const r = rng(97);
  for (let i = 0; i < 5; i++) {
    const ice = box(0.045, 0.045, 0.045, new THREE.MeshStandardMaterial({
      color: "#FFFFFF", transparent: true, opacity: 0.75, roughness: 0.2,
    }), (r() - 0.5) * 0.09, 0.2 + r() * 0.05, (r() - 0.5) * 0.09);
    ice.rotation.set(r() * 0.8, r() * 0.8, r() * 0.8);
    g.add(ice);
  }
  // tetes embun
  for (let i = 0; i < 8; i++) {
    const a = r() * Math.PI * 2;
    const drop = sph(0.007, mat("#DFF2FA", 0.15), Math.cos(a) * 0.082, 0.08 + r() * 0.15, Math.sin(a) * 0.082);
    drop.castShadow = false;
    g.add(drop);
  }
  g.scale.setScalar(scale);
  return g;
}

function piring(r = 0.24) {
  const g = new THREE.Group();
  const base = cyl(r, r * 0.62, 0.035, mat("#FFFFFF", 0.35), 0, 0.018, 0, 36);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.016, 10, 40), mat("#E8EEF2", 0.35));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.04;
  rim.castShadow = true;
  g.add(base, rim);
  return g;
}

/** Ayam geprek di piring: nasi, ayam geprek sambal merah, lalapan. */
export function buildAyamGeprek(scale = 1) {
  const g = new THREE.Group();
  g.add(piring(0.26));
  const nasi = sph(0.115, mat("#FFFDF4", 0.95), -0.1, 0.055, 0.02, 1, 0.62, 1);
  g.add(nasi);
  const ayam = sph(0.13, mat("#C97A34", 0.8), 0.09, 0.07, -0.02, 1.15, 0.62, 1);
  g.add(ayam);
  const r = rng(103);
  for (let i = 0; i < 9; i++) {
    g.add(sph(0.032, mat(i % 2 ? "#E09A4A" : "#B06828", 0.85),
      0.09 + (r() - 0.5) * 0.2, 0.125 + r() * 0.02, -0.02 + (r() - 0.5) * 0.16));
  }
  // sambal level sepuluh menumpuk
  const sambal = sph(0.105, mat(PAL.chili, 0.55), 0.09, 0.135, -0.02, 1.1, 0.42, 1);
  g.add(sambal);
  for (let i = 0; i < 7; i++) {
    g.add(sph(0.02, mat(i % 2 ? PAL.chiliDark : "#F26A4A", 0.5),
      0.09 + (r() - 0.5) * 0.17, 0.165 + r() * 0.015, -0.02 + (r() - 0.5) * 0.13));
  }
  // cabai utuh
  for (let i = 0; i < 3; i++) {
    const cabai = cone(0.016, 0.11, mat(PAL.chiliDark, 0.5), 0.2 + i * 0.035, 0.07, 0.12 - i * 0.05, 10);
    cabai.rotation.set(1.2, 0, 0.7 + i * 0.4);
    g.add(cabai);
  }
  // lalapan timun dan kemangi
  for (let i = 0; i < 3; i++) {
    const timun = cyl(0.042, 0.042, 0.018, mat("#BFE3A8", 0.6), -0.17 + i * 0.07, 0.05, 0.15, 20);
    timun.rotation.z = 0.15;
    g.add(timun);
  }
  for (let i = 0; i < 6; i++) {
    g.add(sph(0.03, mat(PAL.leaf, 0.9), -0.02 + (r() - 0.5) * 0.14, 0.06, 0.16 + (r() - 0.5) * 0.06, 1, 0.4, 1.4));
  }
  g.scale.setScalar(scale);
  return g;
}

/** Gorengan di piring: bakwan, tahu isi, pisang goreng. */
export function buildGorengan(scale = 1) {
  const g = new THREE.Group();
  g.add(piring(0.24));
  const r = rng(109);
  const cols = ["#D99A44", "#C97A34", "#E8B45E", "#B8682E"];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const piece = sph(0.062, mat(cols[i % cols.length], 0.9),
      Math.cos(a) * 0.11, 0.07 + (i % 2) * 0.035, Math.sin(a) * 0.11,
      1.25, 0.55, 1);
    piece.rotation.y = r() * 3;
    g.add(piece);
    // bintik sayur bakwan
    for (let j = 0; j < 3; j++) {
      g.add(sph(0.014, mat(PAL.leaf, 0.9),
        piece.position.x + (r() - 0.5) * 0.08, piece.position.y + 0.032, piece.position.z + (r() - 0.5) * 0.06));
    }
  }
  g.add(sph(0.07, mat("#E8B45E", 0.9), 0, 0.13, 0, 1.3, 0.55, 1));
  // cabai rawit pendamping
  for (let i = 0; i < 4; i++) {
    const cabai = cone(0.013, 0.08, mat(PAL.leaf, 0.55), 0.16 + (r() - 0.5) * 0.06, 0.06, 0.1 + (r() - 0.5) * 0.08, 10);
    cabai.rotation.set(1.3, 0, r() * 2);
    g.add(cabai);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Timbangan badan dengan jarum dan angka generik. */
export function buildTimbangan(scale = 1) {
  const g = new THREE.Group();
  const body = box(0.62, 0.09, 0.58, mat("#E8EEF2", 0.4), 0, 0.045, 0);
  const top = box(0.54, 0.03, 0.5, mat(PAL.teal, 0.6), 0, 0.1, 0);
  g.add(body, top);
  for (const s of [-1, 1]) {
    g.add(box(0.16, 0.02, 0.3, mat(PAL.tealDark, 0.7), s * 0.15, 0.12, 0.04));
  }
  const dial = cyl(0.11, 0.11, 0.035, mat("#FFFFFF", 0.35), 0, 0.115, -0.17, 32);
  const dialRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 36), mat(PAL.ink, 0.5));
  dialRim.rotation.x = Math.PI / 2;
  dialRim.position.set(0, 0.132, -0.17);
  const needle = box(0.012, 0.012, 0.09, mat(PAL.chili, 0.5), 0.028, 0.14, -0.19);
  needle.rotation.y = -0.7;
  g.add(dial, dialRim, needle);
  for (let i = 0; i < 9; i++) {
    const a = -2.2 + i * 0.55;
    g.add(box(0.008, 0.01, 0.028, mat(PAL.ink, 0.6),
      Math.sin(a) * 0.088, 0.136, -0.17 - Math.cos(a) * 0.088));
  }
  g.scale.setScalar(scale);
  return g;
}

/** Sepatu olahraga berdebu: sepasang, satu miring, debu abu di atas. */
export function buildSepatuBerdebu(scale = 1) {
  const g = new THREE.Group();
  const oneShoe = (dust: number) => {
    const s = new THREE.Group();
    const sole = box(0.4, 0.045, 0.14, mat("#E8E2D4", 0.8), 0, 0.023, 0);
    const upper = sph(0.11, mat(PAL.teal, 0.85), -0.05, 0.065, 0, 1.55, 0.62, 0.62);
    const toe = sph(0.075, mat(PAL.tealLight, 0.85), 0.14, 0.05, 0, 1.3, 0.55, 0.85);
    const heel = box(0.09, 0.13, 0.12, mat(PAL.tealDark, 0.85), -0.145, 0.09, 0);
    s.add(sole, upper, toe, heel);
    for (let i = 0; i < 4; i++) {
      const lace = box(0.02, 0.014, 0.1, mat("#FFFFFF", 0.8), -0.06 + i * 0.05, 0.135 - i * 0.012, 0);
      lace.rotation.z = -0.25;
      s.add(lace);
    }
    // lapisan debu
    const r = rng(113 + dust);
    for (let i = 0; i < 14; i++) {
      const d = sph(0.02 + r() * 0.02, mat("#C9BFA8", 1),
        -0.14 + r() * 0.3, 0.13 + r() * 0.03, (r() - 0.5) * 0.09, 1.4, 0.35, 1);
      d.castShadow = false;
      s.add(d);
    }
    return s;
  };
  const a = oneShoe(1); a.position.set(-0.1, 0, 0.1); a.rotation.y = 0.35;
  const b = oneShoe(2); b.position.set(0.16, 0.02, -0.12); b.rotation.set(0, -0.5, 0.5);
  g.add(a, b);
  // sarang laba-laba sederhana di antara sepatu
  const webMat = new THREE.LineBasicMaterial({ color: "#E8E8E8", transparent: true, opacity: 0.75 });
  const pts: THREE.Vector3[] = [];
  const cx = 0.02, cy = 0.3;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 1.2 + 0.4;
    pts.push(new THREE.Vector3(cx, cy, -0.02),
      new THREE.Vector3(cx + Math.cos(ang) * 0.26, cy - Math.abs(Math.sin(ang)) * 0.24, -0.02));
  }
  for (let ring = 1; ring <= 3; ring++) {
    const rad = ring * 0.08;
    for (let i = 0; i < 6; i++) {
      const a1 = (i / 6) * Math.PI * 1.2 + 0.4;
      const a2 = ((i + 1) / 6) * Math.PI * 1.2 + 0.4;
      pts.push(
        new THREE.Vector3(cx + Math.cos(a1) * rad, cy - Math.abs(Math.sin(a1)) * rad * 0.92, -0.02),
        new THREE.Vector3(cx + Math.cos(a2) * rad, cy - Math.abs(Math.sin(a2)) * rad * 0.92, -0.02),
      );
    }
  }
  const web = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), webMat);
  g.add(web);
  g.scale.setScalar(scale);
  return g;
}

/** Poster promo makanan berdiri di papan sandwich generik. */
export function buildPosterPromo(scale = 1) {
  const g = new THREE.Group();
  const makeBoard = () => {
    const board = new THREE.Group();
    board.add(box(0.78, 1.04, 0.045, mat(PAL.woodDark, 0.85), 0, 0.62, 0));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.96),
      new THREE.MeshStandardMaterial({ map: texPosterPromo(), roughness: 0.85 }));
    face.position.set(0, 0.62, 0.026);
    board.add(face);
    board.rotation.x = -0.07;
    return board;
  };
  const front = makeBoard();
  front.position.z = 0.15;
  const backPivot = new THREE.Group();
  backPivot.rotation.y = Math.PI;
  const back = makeBoard();
  back.position.z = 0.15;
  backPivot.add(back);
  g.add(front, backPivot);
  g.add(box(0.7, 0.05, 0.05, mat(PAL.wood, 0.85), 0, 1.14, 0));
  g.scale.setScalar(scale);
  return g;
}

/** Jam alarm meja: dua bel, jarum menunjuk lewat tengah malam. */
export function buildJamAlarm(scale = 1) {
  const g = new THREE.Group();
  const body = cyl(0.17, 0.17, 0.07, mat(PAL.chili, 0.45), 0, 0.22, 0, 36);
  body.rotation.x = Math.PI / 2;
  const face = cyl(0.145, 0.145, 0.075, mat("#FFFDF4", 0.4), 0, 0.22, 0.004, 36);
  face.rotation.x = Math.PI / 2;
  g.add(body, face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.add(box(0.012, i % 3 === 0 ? 0.04 : 0.024, 0.01, mat(PAL.ink, 0.6),
      Math.sin(a) * 0.115, 0.22 + Math.cos(a) * 0.115, 0.045));
  }
  const hour = box(0.016, 0.085, 0.012, mat(PAL.ink, 0.5), 0.02, 0.245, 0.05);
  hour.rotation.z = -0.5;
  const minute = box(0.012, 0.125, 0.012, mat(PAL.ink, 0.5), -0.045, 0.185, 0.05);
  minute.rotation.z = 2.35;
  const pin = sph(0.018, mat(PAL.chiliDark, 0.4), 0, 0.22, 0.055);
  g.add(hour, minute, pin);
  for (const s of [-1, 1]) {
    const bell = sph(0.075, mat(PAL.mustard, 0.35, 0.55), s * 0.14, 0.4, 0, 1, 0.72, 1);
    bell.rotation.z = s * -0.5;
    const armB = cyl(0.012, 0.012, 0.14, mat(PAL.ink, 0.5), s * 0.1, 0.36, 0, 10);
    armB.rotation.z = s * 0.7;
    const leg = cyl(0.014, 0.018, 0.12, mat(PAL.ink, 0.5), s * 0.1, 0.05, 0, 10);
    leg.rotation.z = s * 0.35;
    g.add(bell, armB, leg);
  }
  const hammer = sph(0.028, mat(PAL.ink, 0.5), 0, 0.43, 0);
  g.add(hammer);
  g.scale.setScalar(scale);
  return g;
}

/** Bantal empuk miring. */
export function buildBantal(color = "#FFF6E0", scale = 1) {
  const g = new THREE.Group();
  const body = sph(0.3, mat(color, 0.98), 0, 0.14, 0, 1.35, 0.48, 0.95);
  g.add(body);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.014, 8, 40), mat("#E0CFA8", 0.95));
  seam.rotation.x = Math.PI / 2;
  seam.scale.set(1.35, 0.95, 1);
  seam.position.y = 0.14;
  g.add(seam);
  for (const s of [-1, 1]) {
    g.add(sph(0.05, mat(color, 0.98), s * 0.4, 0.14, 0.24, 1, 0.6, 1));
    g.add(sph(0.05, mat(color, 0.98), s * 0.4, 0.14, -0.24, 1, 0.6, 1));
  }
  g.scale.setScalar(scale);
  return g;
}

/** Dumbbell berdebu dengan sarang laba-laba sederhana. */
export function buildDumbbellBerdebu(scale = 1) {
  const g = new THREE.Group();
  const bar = cyl(0.028, 0.028, 0.52, mat("#8A929C", 0.4, 0.7), 0, 0.14, 0, 16);
  bar.rotation.z = Math.PI / 2;
  g.add(bar);
  for (const s of [-1, 1]) {
    const plate1 = cyl(0.14, 0.14, 0.07, mat("#33304A", 0.6), s * 0.2, 0.14, 0, 28);
    plate1.rotation.z = Math.PI / 2;
    const plate2 = cyl(0.105, 0.105, 0.06, mat("#45405E", 0.6), s * 0.265, 0.14, 0, 28);
    plate2.rotation.z = Math.PI / 2;
    g.add(plate1, plate2);
  }
  const r = rng(127);
  for (let i = 0; i < 16; i++) {
    const d = sph(0.025 + r() * 0.03, mat("#C9BFA8", 1),
      (r() - 0.5) * 0.5, 0.24 + r() * 0.05, (r() - 0.5) * 0.16, 1.5, 0.35, 1);
    d.castShadow = false;
    g.add(d);
  }
  const webMat = new THREE.LineBasicMaterial({ color: "#EFEFEF", transparent: true, opacity: 0.8 });
  const pts: THREE.Vector3[] = [];
  const cx = -0.2, cy = 0.42;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 1.15 + 0.5;
    pts.push(new THREE.Vector3(cx, cy, 0.1),
      new THREE.Vector3(cx + Math.cos(ang) * 0.3, cy - Math.abs(Math.sin(ang)) * 0.28, 0.1));
  }
  for (let ring = 1; ring <= 3; ring++) {
    const rad = ring * 0.09;
    for (let i = 0; i < 6; i++) {
      const a1 = (i / 6) * Math.PI * 1.15 + 0.5;
      const a2 = ((i + 1) / 6) * Math.PI * 1.15 + 0.5;
      pts.push(
        new THREE.Vector3(cx + Math.cos(a1) * rad, cy - Math.abs(Math.sin(a1)) * rad * 0.93, 0.1),
        new THREE.Vector3(cx + Math.cos(a2) * rad, cy - Math.abs(Math.sin(a2)) * rad * 0.93, 0.1),
      );
    }
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), webMat));
  g.scale.setScalar(scale);
  return g;
}

/** Meja kayu sederhana dengan laci. */
export function buildMeja(w = 1.5, d = 0.85, h = 0.92) {
  const g = new THREE.Group();
  g.add(box(w, 0.07, d, matTex(texWoodFloor(1, 1), 0.8), 0, h, 0));
  for (const [x, z] of [[-w / 2 + 0.09, -d / 2 + 0.09], [w / 2 - 0.09, -d / 2 + 0.09],
    [-w / 2 + 0.09, d / 2 - 0.09], [w / 2 - 0.09, d / 2 - 0.09]] as const) {
    g.add(box(0.09, h, 0.09, mat(PAL.woodDark, 0.9), x, h / 2, z));
  }
  g.add(box(w * 0.42, 0.2, d * 0.86, mat(PAL.wood, 0.9), w * 0.24, h - 0.17, 0));
  g.add(sph(0.03, mat(PAL.mustard, 0.4, 0.5), w * 0.24, h - 0.17, d * 0.45));
  return g;
}

/** Kursi kayu dengan sandaran melengkung sederhana. */
export function buildKursi(color = PAL.wood) {
  const g = new THREE.Group();
  g.add(box(0.52, 0.06, 0.5, mat(color, 0.9), 0, 0.58, 0));
  for (const [x, z] of [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.21], [0.22, 0.21]] as const) {
    g.add(box(0.06, 0.58, 0.06, mat(PAL.woodDark, 0.9), x, 0.29, z));
  }
  for (const s of [-1, 1]) {
    g.add(box(0.06, 0.62, 0.06, mat(PAL.woodDark, 0.9), s * 0.22, 0.92, -0.22));
  }
  g.add(box(0.5, 0.13, 0.05, mat(color, 0.9), 0, 1.16, -0.22));
  g.add(box(0.5, 0.11, 0.05, mat(color, 0.9), 0, 0.92, -0.22));
  return g;
}

/** Tanaman pot daun lebar. */
export function buildTanaman(scale = 1, potColor = "#B85C38") {
  const g = new THREE.Group();
  const pot = cyl(0.21, 0.15, 0.34, mat(potColor, 0.9), 0, 0.17, 0, 24);
  const rim = cyl(0.23, 0.23, 0.07, mat(potColor, 0.9), 0, 0.35, 0, 24);
  const soil = cyl(0.19, 0.19, 0.03, mat("#4A3423", 1), 0, 0.38, 0, 24);
  g.add(pot, rim, soil);
  const r = rng(131);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4;
    const tilt = 0.45 + r() * 0.5;
    const stem = cyl(0.014, 0.02, 0.5, mat("#3E6B2E", 0.9),
      Math.cos(a) * 0.09, 0.58, Math.sin(a) * 0.09, 8);
    stem.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    g.add(stem);
    const leaf = sph(0.16, mat(i % 2 ? PAL.leaf : "#5C8A46", 0.9),
      Math.cos(a) * 0.3, 0.82 + r() * 0.22, Math.sin(a) * 0.3, 1.35, 0.32, 0.8);
    leaf.rotation.set(r() * 0.6 - 0.3, -a, r() * 0.6 - 0.3);
    g.add(leaf);
  }
  g.add(sph(0.17, mat("#5C8A46", 0.9), 0, 1.02, 0, 1.2, 0.5, 1.2));
  g.scale.setScalar(scale);
  return g;
}

/** Pohon kampung untuk jalan pagi. */
export function buildPohon(h = 3.6, leafColor = PAL.leaf) {
  const g = new THREE.Group();
  const trunk = cyl(0.14, 0.22, h * 0.55, mat("#6E4630", 0.95), 0, h * 0.275, 0, 12);
  g.add(trunk);
  const r = rng(137);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    const branch = cyl(0.05, 0.09, h * 0.34, mat("#6E4630", 0.95),
      Math.cos(a) * 0.4, h * 0.62, Math.sin(a) * 0.4, 8);
    branch.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    g.add(branch);
  }
  const blobs: [number, number, number, number][] = [
    [0, h * 0.92, 0, 1.05], [-0.85, h * 0.78, 0.25, 0.78], [0.85, h * 0.8, -0.2, 0.82],
    [0.25, h * 0.74, 0.75, 0.7], [-0.3, h * 1.06, -0.4, 0.72], [0.55, h * 1.02, 0.45, 0.66],
  ];
  blobs.forEach(([x, y, z, s], i) => {
    g.add(sph(s, mat(i % 2 ? leafColor : "#5C8A46", 0.95), x, y, z, 1, 0.82, 1));
  });
  for (let i = 0; i < 10; i++) {
    const a = r() * Math.PI * 2;
    g.add(sph(0.07, mat(PAL.mustard, 0.7),
      Math.cos(a) * (0.8 + r() * 0.5), h * (0.72 + r() * 0.36), Math.sin(a) * (0.8 + r() * 0.5)));
  }
  return g;
}

/** Lampu gantung kap teal, bola menyala. Origin di langit-langit. */
export function buildLampuGantung(drop = 0.8, shadeColor = PAL.teal) {
  const g = new THREE.Group();
  g.add(cyl(0.016, 0.016, drop, mat(PAL.ink, 0.6), 0, -drop / 2, 0, 10));
  const shade = cone(0.34, 0.32, mat(shadeColor, 0.55), 0, -drop - 0.1, 0, 28);
  const bulb = sph(0.1, new THREE.MeshStandardMaterial({
    color: "#FFE9B0", emissive: "#FFB84D", emissiveIntensity: 2.2, roughness: 0.4,
  }), 0, -drop - 0.28, 0);
  bulb.castShadow = false;
  const point = new THREE.PointLight("#FFC978", 14, 7, 1.8);
  point.position.set(0, -drop - 0.32, 0);
  g.add(shade, bulb, point);
  return g;
}

/** Partikel udara lambat: debu, daun, atau kunang-kunang. */
export function buildPartikel(n = 90, area: [number, number, number] = [7, 3, 7],
  color = "#FFE9B0", size = 0.035) {
  const r = rng(139);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (r() - 0.5) * area[0];
    pos[i * 3 + 1] = r() * area[1];
    pos[i * 3 + 2] = (r() - 0.5) * area[2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    color, size, transparent: true, opacity: 0.75, depthWrite: false,
  }));
  points.userData.basePos = pos.slice();
  return points;
}

/** Awan gumpalan bola pipih. */
export function buildAwan(scale = 1, color = "#FFFFFF") {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true });
  const blobs: [number, number, number, number][] = [
    [0, 0, 0, 1], [-0.95, -0.12, 0.1, 0.72], [0.95, -0.1, -0.08, 0.78],
    [0.4, 0.32, 0.15, 0.66], [-0.45, 0.28, -0.12, 0.6],
  ];
  for (const [x, y, z, s] of blobs) {
    const b = sph(s, m, x, y, z, 1.25, 0.62, 1);
    b.castShadow = false; b.receiveShadow = false;
    g.add(b);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Laptop generik terbuka, layar riset kosong atau kata bijak.
 *  Origin di dasar tengah. */
export function buildLaptop(screen: ScreenId = "riset", scale = 1) {
  const g = new THREE.Group();
  const base = box(0.62, 0.035, 0.44, mat("#3A3F4A", 0.45, 0.35), 0, 0.02, 0);
  g.add(base);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    g.add(box(0.05, 0.012, 0.05, mat("#596273", 0.5), -0.24 + c * 0.06, 0.042, -0.1 + r * 0.07));
  }
  g.add(box(0.24, 0.012, 0.13, mat("#596273", 0.5), 0, 0.042, 0.13));
  const lid = new THREE.Group();
  lid.position.set(0, 0.035, -0.21);
  lid.rotation.x = -0.32;
  lid.add(box(0.62, 0.44, 0.03, mat("#2B2135", 0.45, 0.3), 0, 0.22, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.38),
    new THREE.MeshStandardMaterial({
      map: screenTexture(screen), roughness: 0.3,
      emissive: "#FFFFFF", emissiveMap: screenTexture(screen), emissiveIntensity: 0.5,
    }));
  face.position.set(0, 0.22, 0.017);
  lid.add(face);
  g.add(lid);
  g.scale.setScalar(scale);
  return g;
}
/** Papan visi berdiri dengan kaki penyangga. Origin di lantai. */
export function buildPapanVisi(scale = 1, coretan = false) {
  const g = new THREE.Group();
  g.add(box(1.5, 1.2, 0.06, mat(PAL.woodDark, 0.85), 0, 1.45, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.08),
    new THREE.MeshStandardMaterial({ map: coretan ? texPapanCoretan() : texPapanVisi(), roughness: 0.85 }));
  face.position.set(0, 1.45, 0.035);
  g.add(face);
  for (const s of [-1, 1]) {
    const leg = box(0.07, 1.0, 0.07, mat(PAL.woodDark, 0.85), s * 0.6, 0.45, -0.05);
    leg.rotation.z = s * 0.12;
    g.add(leg);
  }
  g.add(box(1.34, 0.06, 0.12, mat(PAL.wood, 0.85), 0, 0.82, 0.06));
  g.scale.setScalar(scale);
  return g;
}
/** Dompet kosong terbuka: dua lipatan, slot kartu kosong, koin satu. */
export function buildDompet(scale = 1) {
  const g = new THREE.Group();
  const leather = mat("#6E4630", 0.8);
  const left = box(0.34, 0.46, 0.045, leather, -0.17, 0.23, 0);
  left.rotation.y = 0.35;
  const right = box(0.34, 0.46, 0.045, leather, 0.17, 0.23, 0);
  right.rotation.y = -0.35;
  g.add(left, right);
  for (let i = 0; i < 3; i++) {
    const slot = box(0.26, 0.09, 0.02, mat("#8A5A44", 0.85), -0.185, 0.13 + i * 0.13, 0.045);
    slot.rotation.y = 0.35;
    g.add(slot);
  }
  const coin = cyl(0.055, 0.055, 0.016, mat(PAL.mustard, 0.35, 0.7), 0.19, 0.1, 0.06, 24);
  coin.rotation.x = Math.PI / 2 - 0.35;
  g.add(coin);
  g.scale.setScalar(scale);
  return g;
}
/** Kalender dinding. Origin di tengah. */
export function buildKalender(scale = 1) {
  const g = new THREE.Group();
  g.add(box(0.72, 0.96, 0.04, mat("#FFFFFF", 0.9), 0, 0, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.92),
    new THREE.MeshStandardMaterial({ map: texKalender(), roughness: 0.9 }));
  face.position.z = 0.025;
  g.add(face);
  g.scale.setScalar(scale);
  return g;
}
/** Globe meja: bola peta, poros miring, dudukan. Origin di dasar. */
export function buildGlobe(scale = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.26, 0.32, 0.07, mat(PAL.woodDark, 0.8), 0, 0.035, 0, 28));
  g.add(cyl(0.045, 0.045, 0.22, mat("#8A929C", 0.4, 0.6), 0, 0.16, 0, 16));
  const ball = new THREE.Group();
  ball.position.y = 0.62;
  ball.rotation.z = 0.41;
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 36, 24),
    new THREE.MeshStandardMaterial({ map: texPetaDunia(), roughness: 0.55 }));
  sphere.castShadow = true;
  ball.add(sphere);
  const axis = cyl(0.02, 0.02, 1.0, mat("#8A929C", 0.4, 0.6), 0, 0, 0, 12);
  ball.add(axis);
  g.add(ball);
  g.userData.ball = ball;
  g.scale.setScalar(scale);
  return g;
}
/** Cangkir kopi dengan uap ditangani partikel di shot. Origin dasar. */
export function buildCangkir(scale = 1, color = PAL.chili) {
  const g = new THREE.Group();
  g.add(cyl(0.16, 0.12, 0.03, mat("#FFFFFF", 0.4), 0, 0.015, 0, 28));
  g.add(cyl(0.115, 0.085, 0.17, mat(color, 0.4), 0, 0.115, 0, 28));
  g.add(cyl(0.1, 0.1, 0.02, mat("#4A2C14", 0.35), 0, 0.195, 0, 28));
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 12, 24, Math.PI),
    mat(color, 0.4));
  handle.position.set(0.125, 0.115, 0);
  handle.rotation.z = -Math.PI / 2;
  handle.castShadow = true;
  g.add(handle);
  g.scale.setScalar(scale);
  return g;
}
/** Cermin berdiri oval untuk shot potensi. Origin di lantai. */
export function buildCermin(scale = 1) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 14, 40),
    mat(PAL.mustard, 0.35, 0.55));
  frame.position.y = 1.35;
  frame.scale.set(0.82, 1.25, 1);
  frame.castShadow = true;
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40),
    new THREE.MeshStandardMaterial({
      color: "#DFF2FA", roughness: 0.08, metalness: 0.65,
      emissive: "#BFE0EE", emissiveIntensity: 0.35,
    }));
  glass.position.set(0, 1.35, -0.01);
  glass.scale.set(0.82, 1.25, 1);
  g.add(frame, glass);
  for (const s of [-1, 1]) {
    const leg = box(0.07, 0.85, 0.07, mat(PAL.woodDark, 0.85), s * 0.34, 0.4, 0);
    leg.rotation.z = s * 0.18;
    g.add(leg);
  }
  g.scale.setScalar(scale);
  return g;
}
/** Tumpukan kertas rencana bisnis. Origin di dasar. */
export function buildTumpukanKertas(scale = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const sheet = box(0.52, 0.022, 0.7, mat(i % 3 === 0 ? "#FFF0D6" : "#FFFFFF", 0.95),
      Math.sin(i * 2.3) * 0.05, 0.02 + i * 0.024, Math.cos(i * 1.7) * 0.04);
    sheet.rotation.y = Math.sin(i * 1.9) * 0.22;
    g.add(sheet);
  }
  const top = box(0.46, 0.012, 0.6, mat(PAL.mustardLight, 0.9), 0.02, 0.245, 0);
  top.rotation.y = 0.14;
  g.add(top);
  g.scale.setScalar(scale);
  return g;
}
/** Mikrofon podcast di lengan penyangga. Origin di dasar meja. */
export function buildMikrofon(scale = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.16, 0.19, 0.05, mat(PAL.ink, 0.6), 0, 0.025, 0, 24));
  const arm = cyl(0.028, 0.028, 0.72, mat(PAL.ink, 0.5, 0.4), 0.14, 0.38, 0, 12);
  arm.rotation.z = -0.38;
  g.add(arm);
  const mic = new THREE.Group();
  mic.position.set(0.28, 0.72, 0);
  mic.rotation.z = 0.5;
  mic.add(cyl(0.085, 0.095, 0.3, mat("#33302E", 0.55), 0, 0, 0, 24));
  mic.add(sph(0.088, mat("#4A4A52", 0.8), 0, 0.16, 0, 1, 0.8, 1));
  mic.add(cyl(0.098, 0.098, 0.05, mat(PAL.mustard, 0.4, 0.4), 0, -0.1, 0, 24));
  g.add(mic);
  g.scale.setScalar(scale);
  return g;
}
/** Ring light generik untuk meja upload. Origin di lantai. */
export function buildRingLight(scale = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.03, 0.03, 1.5, mat(PAL.ink, 0.5, 0.4), 0, 0.75, 0, 12));
  for (let i = 0; i < 3; i++) {
    const leg = cyl(0.02, 0.02, 0.62, mat(PAL.ink, 0.5), Math.cos(i * 2.1) * 0.2, 0.16, Math.sin(i * 2.1) * 0.2, 10);
    leg.rotation.z = Math.cos(i * 2.1) * 0.6;
    leg.rotation.x = -Math.sin(i * 2.1) * 0.6;
    g.add(leg);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 14, 44),
    new THREE.MeshStandardMaterial({
      color: "#FFFFFF", emissive: "#FFF3DC", emissiveIntensity: 1.6, roughness: 0.4,
    }));
  ring.position.y = 1.72;
  g.add(ring);
  g.scale.setScalar(scale);
  return g;
}
/** Etalase kosong warung: rak kaca tanpa produk. Origin lantai. */
export function buildEtalaseKosong(scale = 1) {
  const g = new THREE.Group();
  g.add(box(2.2, 0.85, 0.8, mat(PAL.tealDark, 0.8), 0, 0.43, 0));
  g.add(box(2.3, 0.07, 0.9, matTex(texWoodFloor(2, 1), 0.75), 0, 0.9, 0));
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#DFF2FA", transparent: true, opacity: 0.2, roughness: 0.12, side: THREE.DoubleSide,
  });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.8), glassMat);
  front.position.set(0, 1.35, 0.4);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.8), glassMat);
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, 1.76, 0);
  g.add(front, top);
  for (const s of [-1, 1]) g.add(box(0.06, 0.85, 0.06, mat("#8A929C", 0.4, 0.6), s * 1.05, 1.35, 0.4));
  g.add(box(2.1, 0.05, 0.05, mat("#8A929C", 0.4, 0.6), 0, 1.76, 0.4));
  // rak dalam kosong, satu label harga tanpa produk
  g.add(box(2.0, 0.04, 0.6, mat("#C9D4DA", 0.4, 0.5), 0, 1.28, 0));
  const tag = box(0.34, 0.2, 0.02, mat(PAL.mustardLight, 0.85), -0.5, 1.06, 0.3);
  tag.rotation.z = -0.12;
  g.add(tag);
  g.scale.setScalar(scale);
  return g;
}
