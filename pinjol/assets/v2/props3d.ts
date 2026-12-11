// Prop 3D BARU (library v2) dibangun dari geometry three.js, tanpa GLB.
// Material beda roughness sesuai checklist: logam halus, kayu/kain kasar,
// emissive hanya layar, lampu, dan api.
import * as THREE from "three";
import { PAL } from "./palette";
import { screenTexture, type ScreenId } from "./screens";
import { texKalender, texMenuKafe, texKuitansi, texStone, texDirt } from "./textures";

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
export function cone(r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

/** HP 3D dengan layar generik; casing oranye mulai P09. Tinggi 0.34 m (prop makro). */
export function buildHp(screen: ScreenId, orangeCase = false, h = 0.34) {
  const g = new THREE.Group();
  const w = h * 0.5, d = h * 0.045;
  const body = box(w, h, d, mat(orangeCase ? PAL.orange : "#2A2F3A", 0.45), 0, 0, 0);
  g.add(body);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.9, h * 0.94),
    new THREE.MeshBasicMaterial({ map: screenTexture(screen) }),
  );
  scr.position.z = d / 2 + 0.002;
  g.add(scr);
  // kamera belakang + kilau casing
  const cam = cyl(h * 0.035, h * 0.035, 0.008, mat("#14161C", 0.3, 0.4), -w * 0.3, h * 0.38, -d / 2 - 0.003);
  cam.rotation.x = Math.PI / 2;
  g.add(cam);
  if (orangeCase) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(h * 0.11, h * 0.012, 10, 32),
      mat("#FFF3E0", 0.5));
    ring.position.set(0, h * 0.05, -d / 2 - 0.004);
    g.add(ring);
  }
  return g;
}

/** Sepatu branded generik tanpa logo: chunky putih-oranye. */
export function buildSepatu() {
  const g = new THREE.Group();
  const mk = (x: number, rotY: number) => {
    const s = new THREE.Group();
    const sole = box(0.34, 0.07, 0.15, mat(PAL.orange, 0.6), 0, 0.035, 0);
    const mid = box(0.35, 0.045, 0.16, mat("#FFFFFF", 0.55), 0, 0.09, 0);
    const upper = sph(0.13, mat("#FFFFFF", 0.75), -0.03, 0.13, 0, 1.45, 0.62, 0.62);
    const toe = sph(0.085, mat("#F3E9D2", 0.7), 0.15, 0.1, 0, 1.1, 0.62, 0.85);
    const heel = sph(0.09, mat(PAL.orange, 0.7), -0.15, 0.15, 0, 0.75, 1.05, 0.85);
    s.add(sole, mid, upper, toe, heel);
    for (const sd of [-1, 1]) {
      const stripe = box(0.2, 0.04, 0.016, mat(PAL.orange, 0.6), 0.02, 0.125, sd * 0.078);
      stripe.rotation.z = 0.18;
      s.add(stripe);
    }
    for (let i = 0; i < 3; i++) {
      const lace = box(0.03, 0.018, 0.11, mat("#D8D2C4", 0.9), -0.06 + i * 0.07, 0.2 - i * 0.012, 0);
      lace.rotation.z = -0.2;
      s.add(lace);
    }
    s.position.set(x, 0, 0);
    s.rotation.y = rotY;
    return s;
  };
  g.add(mk(-0.14, 0.25), mk(0.16, -0.15));
  return g;
}

/** Cup kopi mahal takeaway generik + sedotan. */
export function buildKopiMahal() {
  const g = new THREE.Group();
  const cup = cyl(0.075, 0.055, 0.24, mat("#FFFFFF", 0.5), 0, 0.12, 0, 28);
  const sleeve = cyl(0.072, 0.066, 0.1, mat(PAL.wood, 0.95), 0, 0.12, 0, 28);
  const lid = cyl(0.082, 0.078, 0.035, mat("#3A2E22", 0.55), 0, 0.255, 0, 28);
  const straw = cyl(0.011, 0.011, 0.2, mat(PAL.red, 0.5), 0.035, 0.36, 0, 12);
  straw.rotation.z = -0.22;
  const foam = cyl(0.068, 0.068, 0.012, mat("#E8C9A0", 0.9), 0, 0.238, 0, 28);
  g.add(cup, sleeve, lid, straw, foam);
  return g;
}

/** Gelas kopi warung kaca. */
export function buildGelasKopi() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.042, 0.13, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: "#DFF2FA", transparent: true, opacity: 0.35, roughness: 0.15 }),
  );
  glass.position.y = 0.065;
  const coffee = cyl(0.046, 0.04, 0.1, mat("#2E1B10", 0.35), 0, 0.055, 0);
  const foam = cyl(0.047, 0.047, 0.014, mat("#C98F5A", 0.8), 0, 0.108, 0);
  const saucer = cyl(0.085, 0.055, 0.018, mat("#FFFDF6", 0.4), 0, 0.009, 0);
  const spoon = box(0.16, 0.008, 0.025, mat("#B9C4D6", 0.3, 0.8), 0.09, 0.02, 0.05);
  spoon.rotation.y = 0.6;
  g.add(glass, coffee, foam, saucer, spoon);
  return g;
}

export function buildKalender() {
  const g = new THREE.Group();
  const board = box(0.62, 0.78, 0.03, mat("#FFFDF6", 0.9));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.74),
    new THREE.MeshStandardMaterial({ map: texKalender(), roughness: 0.9 }));
  face.position.z = 0.017;
  const clip = box(0.2, 0.05, 0.05, mat(PAL.red, 0.6), 0, 0.41, 0);
  g.add(board, face, clip);
  return g;
}

export function buildMenuKafe() {
  const g = new THREE.Group();
  const board = box(0.85, 1.05, 0.05, mat("#2A2F3A", 0.85), 0, 0.95, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0),
    new THREE.MeshStandardMaterial({ map: texMenuKafe(), roughness: 0.85 }));
  face.position.set(0, 0.95, 0.028);
  const legL = box(0.06, 0.95, 0.06, mat(PAL.wood, 0.9), -0.34, 0.47, -0.12);
  legL.rotation.x = 0.22;
  const legR = legL.clone(); legR.position.x = 0.34;
  const legF = box(0.06, 0.5, 0.06, mat(PAL.wood, 0.9), -0.34, 0.25, 0.02);
  const legF2 = legF.clone(); legF2.position.x = 0.34;
  g.add(board, face, legL, legR, legF, legF2);
  return g;
}

/** Tumpukan kuitansi cicilan, tinggi bisa diskala untuk gag bertambah. */
export function buildKuitansiStack(n = 7) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const sheet = box(0.34, 0.012, 0.46, mat(i % 2 ? "#FFF6E0" : "#FFFFFF", 0.95),
      Math.sin(i * 2.3) * 0.02, 0.008 + i * 0.013, Math.cos(i * 1.7) * 0.02);
    sheet.rotation.y = Math.sin(i * 1.3) * 0.22;
    g.add(sheet);
  }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.44),
    new THREE.MeshStandardMaterial({ map: texKuitansi(), roughness: 0.95 }));
  top.rotation.x = -Math.PI / 2;
  top.rotation.z = 0.12;
  top.position.y = 0.012 + n * 0.013;
  g.add(top);
  return g;
}

export function buildDompetKosong() {
  const g = new THREE.Group();
  const left = box(0.2, 0.26, 0.025, mat("#5A3A26", 0.8), -0.1, 0.13, 0);
  left.rotation.z = 0.16;
  const right = box(0.2, 0.26, 0.025, mat("#6E4630", 0.8), 0.1, 0.13, 0);
  right.rotation.z = -0.16;
  const inner = box(0.34, 0.2, 0.012, mat("#3E2A1C", 0.95), 0, 0.12, 0.012);
  const slot = box(0.13, 0.09, 0.014, mat("#8A6E4A", 0.9), -0.09, 0.16, 0.02);
  const coin = cyl(0.032, 0.032, 0.008, mat("#C9A227", 0.35, 0.85), 0.16, 0.012, 0.1);
  g.add(left, right, inner, slot, coin);
  return g;
}

export function buildUangTunai() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const bill = box(0.3, 0.006, 0.14, mat(i % 2 ? "#7A9A6B" : "#A8C49A", 0.9),
      Math.sin(i * 2.1) * 0.03, 0.005 + i * 0.007, Math.cos(i * 1.9) * 0.02);
    bill.rotation.y = Math.sin(i * 1.4) * 0.3;
    g.add(bill);
  }
  const band = box(0.07, 0.05, 0.15, mat(PAL.orange, 0.85), 0, 0.026, 0);
  g.add(band);
  return g;
}

/** Motor bebek generik 3D detail: bodi, roda, jok, stang, lampu emissive. */
export function buildMotor() {
  const g = new THREE.Group();
  const bodyM = mat("#2E5E8A", 0.35, 0.25);
  const darkM = mat("#23262E", 0.7);
  const chrome = mat("#C9D2DE", 0.25, 0.85);
  const wheel = (x: number) => {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.075, 14, 36), darkM);
    tire.castShadow = true;
    const hub = cyl(0.07, 0.07, 0.07, chrome, 0, 0, 0);
    hub.rotation.x = Math.PI / 2;
    w.add(tire, hub);
    for (let i = 0; i < 6; i++) {
      const spoke = box(0.5, 0.03, 0.03, chrome);
      spoke.rotation.z = i * Math.PI / 6;
      w.add(spoke);
    }
    w.position.set(x, 0.34, 0);
    return w;
  };
  g.add(wheel(-0.72), wheel(0.72));
  // rangka + bodi
  const floor = box(0.62, 0.09, 0.3, darkM, 0.05, 0.34, 0);
  const legShield = box(0.16, 0.62, 0.4, bodyM, 0.52, 0.68, 0);
  legShield.rotation.z = -0.18;
  const spine = box(0.78, 0.2, 0.3, bodyM, -0.18, 0.66, 0);
  spine.rotation.z = 0.1;
  const tail = box(0.42, 0.16, 0.28, bodyM, -0.68, 0.74, 0);
  tail.rotation.z = 0.16;
  const seat = box(0.74, 0.13, 0.32, mat("#1B1E26", 0.85), -0.34, 0.82, 0);
  const sideCover = sph(0.3, bodyM, -0.42, 0.58, 0, 1.5, 0.72, 0.62);
  seat.rotation.z = 0.05;
  const engine = box(0.42, 0.3, 0.3, mat("#6E7686", 0.4, 0.6), -0.05, 0.36, 0);
  const exhaust = cyl(0.05, 0.065, 0.72, chrome, -0.5, 0.3, 0.17);
  exhaust.rotation.z = Math.PI / 2 - 0.1;
  // stang + lampu
  const fork = cyl(0.035, 0.035, 0.85, chrome, 0.66, 0.72, 0);
  fork.rotation.z = 0.32;
  const bar = cyl(0.028, 0.028, 0.58, darkM, 0.5, 1.14, 0);
  bar.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    const grip = cyl(0.04, 0.04, 0.14, darkM, 0.5, 1.14, s * 0.3);
    grip.rotation.x = Math.PI / 2;
    const stalk = cyl(0.014, 0.014, 0.22, chrome, 0.5, 1.26, s * 0.24);
    stalk.rotation.x = s * 0.35;
    const mirror = sph(0.062, chrome, 0.48, 1.36, s * 0.3, 1.15, 0.8, 0.32);
    g.add(grip, stalk, mirror);
  }
  const lamp = sph(0.1, new THREE.MeshStandardMaterial({
    color: "#FFE9B0", emissive: "#FFC95E", emissiveIntensity: 0.9, roughness: 0.3,
  }), 0.66, 1.02, 0, 0.7, 1, 1);
  const lampCase = cyl(0.115, 0.09, 0.12, bodyM, 0.6, 1.02, 0);
  lampCase.rotation.z = Math.PI / 2;
  const fenderF = box(0.5, 0.05, 0.2, bodyM, 0.72, 0.66, 0);
  fenderF.rotation.z = -0.12;
  const fenderR = box(0.44, 0.05, 0.2, bodyM, -0.78, 0.64, 0);
  fenderR.rotation.z = 0.3;
  const plate = box(0.03, 0.16, 0.3, mat("#FFFDF6", 0.6), -0.92, 0.52, 0);
  const stand = cyl(0.025, 0.025, 0.5, darkM, -0.12, 0.18, 0.2);
  stand.rotation.x = 0.5;
  g.add(floor, legShield, spine, tail, seat, sideCover, engine, exhaust, fork, bar,
    lamp, lampCase, fenderF, fenderR, plate, stand);
  g.rotation.z = 0.045; // miring di standar
  return g;
}

/** Bekas parkir kosong: noda oli + garis kapur + sandal tertinggal. */
export function buildBekasParkir() {
  const g = new THREE.Group();
  const stain = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28),
    new THREE.MeshStandardMaterial({ color: "#2A241E", transparent: true, opacity: 0.55, roughness: 0.4 }));
  stain.rotation.x = -Math.PI / 2;
  stain.position.y = 0.012;
  stain.scale.set(1.5, 0.7, 1);
  g.add(stain);
  for (const [x, z, r] of [[-0.8, 0.34, 0], [0.8, 0.34, 0], [-0.8, -0.34, 0], [0.8, -0.34, 0]] as const) {
    const line = box(0.5, 0.012, 0.05, mat("#FFF6E0", 0.95), x, 0.012, z);
    line.rotation.y = r;
    g.add(line);
  }
  return g;
}

/** Sumur tetangga: dinding batu, tiang, atap kecil, timba + tali. */
export function buildSumur() {
  const g = new THREE.Group();
  const wall = cyl(0.62, 0.68, 0.85, matTex(texStone(3, 1), 0.95), 0, 0.425, 0, 28);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 12, 36), mat("#8A8474", 0.95));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.86; rim.castShadow = true;
  const water = cyl(0.54, 0.54, 0.04, new THREE.MeshStandardMaterial({
    color: "#1E3A4A", roughness: 0.15, metalness: 0.1,
  }), 0, 0.68, 0, 28);
  g.add(wall, rim, water);
  for (const s of [-1, 1]) {
    g.add(cyl(0.055, 0.065, 1.9, mat(PAL.wood, 0.9), s * 0.72, 0.95, 0));
  }
  const axle = cyl(0.05, 0.05, 1.55, mat("#6E4630", 0.85), 0, 1.78, 0);
  axle.rotation.z = Math.PI / 2;
  g.add(axle);
  const rope = cyl(0.014, 0.014, 0.85, mat("#C9B992", 0.95), 0, 1.36, 0);
  const bucket = cyl(0.17, 0.13, 0.26, mat("#2E5E8A", 0.6), 0, 0.86, 0, 20);
  const bucketWater = cyl(0.155, 0.155, 0.03, mat("#7FC4E8", 0.2), 0, 0.97, 0, 20);
  g.add(rope, bucket, bucketWater);
  const roofL = box(1.7, 0.06, 0.95, mat("#8A4A34", 0.9), 0, 2.12, -0.38);
  roofL.rotation.x = 0.5;
  const roofR = box(1.7, 0.06, 0.95, mat("#9A5540", 0.9), 0, 2.12, 0.38);
  roofR.rotation.x = -0.5;
  g.add(roofL, roofR);
  return g;
}

/** Lubang gali: bibir tanah, dinding gelap, gundukan, sekop. depth 0..1. */
export function buildLubangGali(depth = 0.7) {
  const g = new THREE.Group();
  const dirtM = matTex(texDirt(2, 2), 1);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.16, 12, 32), dirtM);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.05;
  rim.scale.set(1, 1, 0.42);
  rim.castShadow = true; rim.receiveShadow = true;
  const hole = cyl(0.64, 0.42, 0.5 + depth * 0.9, mat("#241812", 1), 0, -(0.2 + depth * 0.45), 0, 28);
  const bottom = cyl(0.42, 0.42, 0.04, mat("#17100B", 1), 0, -(0.42 + depth * 0.88), 0, 28);
  g.add(rim, hole, bottom);
  // gundukan tanah galian
  for (let i = 0; i < 5; i++) {
    const a = i * 1.35 + 0.4;
    g.add(sph(0.24 + (i % 3) * 0.07, dirtM, Math.cos(a) * 0.95, 0.05, Math.sin(a) * 0.8, 1.2, 0.55, 1));
  }
  const mound = sph(0.55, dirtM, 1.05, 0.08, -0.5, 1.25, 0.62, 1);
  g.add(mound);
  return g;
}

/** Pohon kampung berlapis: batang bercabang + tajuk bola bertumpuk. */
export function buildPohon(h = 3.4, leafColor = PAL.leaf) {
  const g = new THREE.Group();
  const trunkM = mat("#5E4230", 0.95);
  const trunk = cyl(0.13, 0.22, h * 0.52, trunkM, 0, h * 0.26, 0);
  trunk.rotation.z = 0.05;
  g.add(trunk);
  for (const [rz, x, y] of [[0.7, 0.34, h * 0.52], [-0.62, -0.3, h * 0.58], [0.25, 0.12, h * 0.66]] as const) {
    const br = cyl(0.05, 0.09, h * 0.34, trunkM, x, y, 0);
    br.rotation.z = rz;
    g.add(br);
  }
  const leafM = mat(leafColor, 0.95);
  const leafM2 = mat("#5E8A48", 0.95);
  const blobs: [number, number, number, number][] = [
    [0, h * 0.86, 0, h * 0.3], [-h * 0.24, h * 0.74, 0.1, h * 0.22],
    [h * 0.25, h * 0.76, -0.08, h * 0.23], [0.05, h * 1.0, 0.05, h * 0.22],
    [-h * 0.12, h * 0.92, -0.18, h * 0.18], [h * 0.16, h * 0.9, 0.2, h * 0.17],
  ];
  blobs.forEach(([x, y, z, r], i) => g.add(sph(r, i % 2 ? leafM2 : leafM, x, y, z, 1, 0.82, 1)));
  // buah oranye kecil
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    g.add(sph(0.055, mat(PAL.orange, 0.6), Math.cos(a) * h * 0.26, h * (0.72 + (i % 4) * 0.09), Math.sin(a) * h * 0.24));
  }
  return g;
}

/** Pohon pisang: batang semu + daun lebar melengkung. */
export function buildPisang(h = 2.8) {
  const g = new THREE.Group();
  g.add(cyl(0.11, 0.17, h * 0.62, mat("#7A9A52", 0.9), 0, h * 0.31, 0));
  const leafM = new THREE.MeshStandardMaterial({ color: "#5E9A44", roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.58, h * 0.66, 1, 6), leafM);
    const pos = leaf.geometry.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      const t = (y + h * 0.31) / (h * 0.62);
      pos.setZ(v, -Math.pow(t, 2) * h * 0.3);
      pos.setX(v, pos.getX(v) * (1 - t * 0.55));
    }
    leaf.geometry.computeVertexNormals();
    leaf.position.set(Math.cos(a) * 0.42, h * 0.84, Math.sin(a) * 0.42);
    leaf.rotation.set(0.85, -a + Math.PI / 2, 0, "YXZ");
    leaf.castShadow = true;
    g.add(leaf);
  }
  const bunch = sph(0.16, mat("#E8C93A", 0.7), 0.3, h * 0.55, 0.15, 0.8, 1.35, 0.8);
  g.add(bunch);
  return g;
}

/** Rumpun rumput gundukan + bunga kecil, bukan kerucut tajam. */
export function buildRumput(n = 7, spread = 0.8) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const x = Math.sin(i * 2.7) * spread, z = Math.cos(i * 1.9) * spread * 0.7;
    g.add(sph(0.16 + (i % 3) * 0.05, mat(i % 2 ? "#5E8A48" : PAL.leaf, 0.95), x, 0.03, z, 1.25, 0.5, 1));
    if (i % 3 === 0) g.add(sph(0.04, mat(i % 2 ? "#FFF" : PAL.orange, 0.7), x + 0.08, 0.14, z));
  }
  return g;
}

/** Lampu gantung emissive + kap. */
export function buildLampuGantung(drop = 0.7) {
  const g = new THREE.Group();
  g.add(cyl(0.014, 0.014, drop, mat(PAL.ink, 0.8), 0, -drop / 2, 0, 8));
  const shade = cone(0.24, 0.22, mat(PAL.leaf, 0.5, 0.3), 0, -drop - 0.08, 0);
  const bulb = sph(0.075, new THREE.MeshStandardMaterial({
    color: "#FFE9B0", emissive: "#FFB84D", emissiveIntensity: 1.6, roughness: 0.3,
  }), 0, -drop - 0.2, 0);
  g.add(shade, bulb);
  return g;
}

/** Partikel udara: debu siang / kunang malam, seed tetap. */
export function buildPartikel(n = 90, area: [number, number, number] = [7, 3, 7], color = "#FFE9B0", size = 0.035) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  let s = 12345;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (rnd() - 0.5) * area[0];
    pos[i * 3 + 1] = 0.25 + rnd() * area[1];
    pos[i * 3 + 2] = (rnd() - 0.5) * area[2];
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    color, size, transparent: true, opacity: 0.75, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  return new THREE.Points(geo, m);
}

/** Awan pipih berlapis. */
export function buildAwan(scale = 1, color = "#FFFFFF") {
  const g = new THREE.Group();
  const m = mat(color, 1);
  g.add(sph(0.55, m, 0, 0, 0, 1.5, 0.55, 0.8));
  g.add(sph(0.42, m, -0.55, -0.06, 0.05, 1.3, 0.5, 0.75));
  g.add(sph(0.46, m, 0.58, -0.04, -0.04, 1.35, 0.52, 0.78));
  g.add(sph(0.36, m, 0.12, 0.2, 0, 1.2, 0.6, 0.8));
  g.traverse((o: THREE.Object3D) => { o.castShadow = false; o.receiveShadow = false; });
  g.scale.setScalar(scale);
  return g;
}
