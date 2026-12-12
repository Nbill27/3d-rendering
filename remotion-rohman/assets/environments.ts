// Environment 3D "Rohman motivator" (adaptasi pola Bowo/Nama Indonesia): gaya ruangan sungguhan
// seperti staging Nama Indonesia rev2/rev3 (bukan diorama panggung
// gaya lama): kamera dekat di dalam ruang, dinding samping dan
// belakang mengisi frame sampai tepi, kusen pintu foreground,
// langit-langit berbalok, lantai sampai bawah kamera, jendela
// shutter, rak, lampu gantung, karpet, meja foreground dekat kamera.
// Plus jalan pagi kampung outdoor dengan foreground tepi frame.
// Semua geometry dari kode, tanpa GLB, tanpa gambar AI.
import * as THREE from "three";
import { PAL } from "./palette";
import {
  mat, matTex, box, cyl, sph, cone, buildEsKopi, buildAyamGeprek,
  buildGorengan, buildHp, buildTimbangan, buildSepatuBerdebu,
  buildPosterPromo, buildJamAlarm, buildBantal, buildDumbbellBerdebu,
  buildMeja, buildKursi, buildTanaman, buildPohon, buildLampuGantung,
  buildPartikel, buildAwan, buildLaptop, buildPapanVisi,
  buildMikrofon, buildRingLight, buildCangkir, buildGlobe,
} from "./props3d";
import {
  texWoodFloor, texPlaster, texTiles, texCarpet, texBlanket, texRoof,
  texGrass, texDirt, texPosterPromo, texMenuKafe, texMenuGeprek, texClock,
  texPosterKataBijak,
} from "./textures";

export type TimeOfDay = "pagi" | "siang" | "senja" | "malam";
type Updater = (t: number) => void;

function withUpdate(g: THREE.Group, ups: Updater[]) {
  const childUps: Updater[] = [];
  g.traverse((o) => {
    if (o !== g && typeof o.userData.update === "function") childUps.push(o.userData.update);
  });
  g.userData.update = (t: number) => {
    ups.forEach((fn) => fn(t));
    childUps.forEach((fn) => fn(t));
  };
  return g;
}
function sway(obj: THREE.Object3D, phase: number, amp = 0.04): Updater {
  return (t) => {
    obj.rotation.z = Math.sin(t * 1.25 + phase) * amp;
    obj.rotation.x = Math.sin(t * 1.05 + phase * 1.7) * amp * 0.7;
  };
}
function drift(points: THREE.Points, speed = 0.12): Updater {
  const base = points.userData.basePos as Float32Array;
  return (t) => {
    const pos = points.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, base[i * 3 + 1] + Math.sin(t * speed * 4 + i * 1.7) * 0.14);
      pos.setX(i, base[i * 3] + Math.sin(t * speed * 2.2 + i) * 0.18);
    }
    pos.needsUpdate = true;
  };
}

/** Langit gradien kubah + matahari atau bulan + awan. */
export function buildSky(tod: TimeOfDay) {
  const g = new THREE.Group();
  const cols: Record<TimeOfDay, [string, string]> = {
    pagi: [PAL.skyPagiTop, PAL.skyPagiLow],
    siang: ["#5FA8D3", "#CDEAF5"],
    senja: [PAL.skyDuskTop, PAL.skyDuskLow],
    malam: ["#141126", "#332A52"],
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
  if (tod === "pagi" || tod === "senja") {
    const sun = sph(2.3, new THREE.MeshBasicMaterial({ color: "#FFE3A3", fog: false }),
      tod === "pagi" ? 17 : -18, 7.5, -42);
    sun.castShadow = false;
    g.add(sun);
  }
  if (tod === "malam") {
    const moon = sph(1.6, new THREE.MeshBasicMaterial({ color: "#FFF3DC", fog: false }), 15, 17, -44);
    moon.castShadow = false;
    const stars = buildPartikel(170, [72, 26, 8], "#FFFFFF", 0.15);
    stars.position.set(0, 15, -40);
    g.add(moon, stars);
  }
  const cloudColor = tod === "senja" ? "#F2B8C6" : tod === "malam" ? "#453E68" : "#FFFFFF";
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

/** Key hangat + fill dingin + rim, bayangan lembut. */
export function buildLights(tod: TimeOfDay) {
  const g = new THREE.Group();
  const keyColor = tod === "malam" ? "#FFB84D" : tod === "senja" ? "#FF9A5C" : "#FFE0B0";
  const key = new THREE.DirectionalLight(keyColor, tod === "malam" ? 1.35 : 2.5);
  key.position.set(tod === "senja" ? -7 : 5, 8, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  key.shadow.camera.far = 34;
  key.shadow.bias = -0.0004;
  const fill = new THREE.DirectionalLight(tod === "malam" ? "#5A6BA8" : "#A8C8E8", 0.85);
  fill.position.set(-6, 4, 6);
  const amb = new THREE.AmbientLight("#FFF2DC", tod === "malam" ? 0.42 : 0.6);
  const rim = new THREE.DirectionalLight("#FFD9A0", 1.15);
  rim.position.set(0, 5.5, -8);
  g.add(key, fill, amb, rim);
  return g;
}

interface RoomOpts {
  wall: string;
  side: string;
  wainscot: string;
  floor: THREE.Material;
  ceilY?: number;
  half?: number;
  backZ?: number;
  frontZ?: number;
}
/** Cangkang ruangan real-room: lantai sampai bawah kamera, dinding
 *  belakang dan samping mengisi frame, langit-langit berbalok kayu. */
function roomShell(g: THREE.Group, o: RoomOpts) {
  const half = o.half ?? 3.7;
  const backZ = o.backZ ?? -2.8;
  const frontZ = o.frontZ ?? 4.4;
  const ceilY = o.ceilY ?? 4.35;
  const depth = frontZ - backZ;
  const midZ = (frontZ + backZ) / 2;
  const dark = mat(PAL.woodDark, 0.9);
  const floor = box(half * 2 + 0.4, 0.14, depth, o.floor, 0, -0.07, midZ);
  floor.castShadow = false;
  g.add(floor);
  g.add(box(half * 2 + 1.6, ceilY + 1.2, 0.18, matTex(texPlaster(o.wall, 2, 1), 0.95), 0, ceilY / 2 + 0.3, backZ));
  g.add(box(half * 2, 1.08, 0.07, mat(o.wainscot, 0.92), 0, 0.54, backZ + 0.13));
  g.add(box(half * 2, 0.09, 0.1, dark, 0, 1.12, backZ + 0.14));
  g.add(box(half * 2, 0.2, 0.09, dark, 0, 0.1, backZ + 0.13));
  g.add(box(half * 2, 0.22, 0.14, dark, 0, ceilY - 0.11, backZ + 0.16));
  for (const side of [-1, 1]) {
    g.add(box(0.18, ceilY, depth, matTex(texPlaster(o.side, 2, 1), 0.95), side * half, ceilY / 2, midZ));
    g.add(box(0.07, 1.08, depth, mat(o.wainscot, 0.92), side * (half - 0.13), 0.54, midZ));
    g.add(box(0.1, 0.09, depth, dark, side * (half - 0.14), 1.12, midZ));
    g.add(box(0.09, 0.2, depth, dark, side * (half - 0.13), 0.1, midZ));
    g.add(box(0.14, 0.22, depth, dark, side * (half - 0.16), ceilY - 0.11, midZ));
  }
  const ceil = box(half * 2 + 0.4, 0.16, depth, mat("#F0E2C4", 0.95), 0, ceilY + 0.08, midZ);
  ceil.castShadow = false;
  g.add(ceil);
  for (let z = backZ + 0.85; z < frontZ; z += 1.5) {
    g.add(box(half * 2, 0.24, 0.22, dark, 0, ceilY - 0.12, z));
  }
  // kusen pintu foreground dekat kamera: pilar tepi frame kiri kanan
  // dan balok atas, supaya kamera terasa di dalam ruangan sungguhan
  const frameZ = frontZ - 1.05;
  for (const side of [-1, 1]) {
    g.add(box(0.36, ceilY, 0.34, dark, side * (half - 0.62), ceilY / 2, frameZ));
    g.add(box(0.5, 0.3, 0.44, dark, side * (half - 0.62), ceilY - 0.42, frameZ));
    g.add(box(0.5, 0.34, 0.44, dark, side * (half - 0.62), 0.17, frameZ));
  }
  g.add(box(half * 2 - 0.5, 0.34, 0.36, dark, 0, ceilY - 0.17, frameZ));
  return { half, backZ, frontZ, ceilY };
}

/** Jendela shutter teal dengan cahaya hangat dari luar. */
function shutterWindow(w: number, h: number, glow = "#FFE9C4") {
  const g = new THREE.Group();
  const frameM = mat(PAL.woodDark, 0.85);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      color: glow, emissive: "#FFD9A0", emissiveIntensity: 0.75, roughness: 0.4,
    }));
  g.add(glass);
  g.add(box(w + 0.16, 0.1, 0.1, frameM, 0, h / 2 + 0.05, 0.03));
  g.add(box(w + 0.16, 0.1, 0.1, frameM, 0, -h / 2 - 0.05, 0.03));
  g.add(box(0.1, h + 0.16, 0.1, frameM, -w / 2 - 0.05, 0, 0.03));
  g.add(box(0.1, h + 0.16, 0.1, frameM, w / 2 + 0.05, 0, 0.03));
  g.add(box(0.06, h, 0.06, frameM, 0, 0, 0.04));
  g.add(box(w, 0.06, 0.06, frameM, 0, 0, 0.04));
  for (const s of [-1, 1]) {
    const shutter = new THREE.Group();
    shutter.add(box(w * 0.36, h + 0.06, 0.05, mat(PAL.teal, 0.8), 0, 0, 0));
    for (let i = 0; i < 7; i++) {
      shutter.add(box(w * 0.3, 0.055, 0.03, mat(PAL.tealDark, 0.8),
        0, -h / 2 + 0.22 + i * (h - 0.44) / 6, 0.04));
    }
    shutter.position.set(s * (w / 2 + w * 0.2), 0, 0.06);
    shutter.rotation.y = s * -0.22;
    g.add(shutter);
  }
  g.add(box(w + 0.5, 0.09, 0.24, matTex(texWoodFloor(1, 1), 0.85), 0, -h / 2 - 0.14, 0.1));
  return g;
}
function posterFrame(tex: THREE.Texture, w = 0.86, h = 1.15) {
  const g = new THREE.Group();
  g.add(box(w + 0.1, h + 0.1, 0.05, mat(PAL.woodDark, 0.85), 0, 0, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  face.position.z = 0.03;
  g.add(face);
  return g;
}
function clockWall() {
  const g = new THREE.Group();
  const rim = cyl(0.3, 0.3, 0.06, mat(PAL.tealDark, 0.7), 0, 0, 0, 32);
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32),
    new THREE.MeshStandardMaterial({ map: texClock(), roughness: 0.7 }));
  face.position.z = 0.035;
  g.add(rim, face);
  // jarum jam jalan: menit berputar terlihat, jam mengikuti
  const hourHand = box(0.035, 0.15, 0.012, mat(PAL.ink, 0.6), 0, 0.06, 0.05);
  const hourPivot = new THREE.Group();
  hourPivot.add(hourHand);
  const minHand = box(0.025, 0.22, 0.012, mat(PAL.chiliDark, 0.6), 0, 0.09, 0.055);
  const minPivot = new THREE.Group();
  minPivot.add(minHand);
  const pin = cyl(0.025, 0.025, 0.03, mat(PAL.mustard, 0.5), 0, 0, 0.055, 16);
  pin.rotation.x = Math.PI / 2;
  g.add(hourPivot, minPivot, pin);
  g.userData.update = (t: number) => {
    minPivot.rotation.z = -t * 0.55 - 2.2;
    hourPivot.rotation.z = -t * 0.046 - 5.6;
  };
  return g;
}
function shelfUnit(w = 1.5, levels = 3) {
  const g = new THREE.Group();
  const woodM = matTex(texWoodFloor(1, 1), 0.88);
  for (const s of [-1, 1]) g.add(box(0.07, levels * 0.62, 0.42, woodM, s * (w / 2 - 0.035), levels * 0.31, 0));
  for (let i = 0; i <= levels; i++) {
    g.add(box(w, 0.06, 0.42, woodM, 0, 0.08 + i * 0.62, 0));
  }
  g.add(box(w, levels * 0.62, 0.04, mat(PAL.woodDark, 0.9), 0, levels * 0.31, -0.2));
  return g;
}
function booksOnShelf(g: THREE.Group, x: number, y: number, z: number, n = 6) {
  const cols = [PAL.chili, PAL.teal, PAL.mustard, "#7A5AA8", PAL.leaf, "#2E5E8A"];
  for (let i = 0; i < n; i++) {
    const b = box(0.07, 0.4 + (i % 3) * 0.045, 0.28, mat(cols[i % cols.length], 0.9),
      x + i * 0.085, y + 0.22, z);
    if (i === n - 1) b.rotation.z = -0.2;
    g.add(b);
  }
}
function hangingAt(g: THREE.Group, ups: Updater[], x: number, z: number, ceilY: number,
  drop = 0.8, shade = PAL.teal) {
  const pivot = new THREE.Group();
  pivot.position.set(x, ceilY, z);
  pivot.add(buildLampuGantung(drop, shade));
  g.add(pivot);
  ups.push(sway(pivot, x * 1.7 + z));
  return pivot;
}

/** ENV_KAMAR_ROHMAN: kasur, poster kata bijak, rak, shutter,
 *  lampu gantung, karpet, meja foreground dengan es kopi dan alarm. */
export function buildKamarRohman() {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const { ceilY, backZ } = roomShell(g, {
    wall: "#F7EAD0", side: "#F0DFC0", wainscot: "#C98A5A",
    floor: matTex(texWoodFloor(3, 3), 0.85),
  });
  // jendela shutter dinding belakang kiri + berkas cahaya
  const win = shutterWindow(1.35, 1.7);
  win.position.set(-2.15, 2.55, backZ + 0.14);
  g.add(win);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.6),
    new THREE.MeshBasicMaterial({
      color: "#FFE0B0", transparent: true, opacity: 0.15,
      depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    }));
  shaft.position.set(-1.75, 1.5, -1.35);
  shaft.rotation.set(0.72, 0.16, 0.1);
  g.add(shaft);
  // poster kata bijak + jam dinding jarum jalan
  const poster = posterFrame(texPosterKataBijak(), 0.92, 1.23);
  poster.position.set(0.55, 2.75, backZ + 0.16);
  poster.rotation.z = -0.03;
  g.add(poster);
  const clock = clockWall();
  clock.position.set(2.35, 3.15, backZ + 0.16);
  g.add(clock);
  // kasur berantakan kiri tengah
  const bed = new THREE.Group();
  bed.add(box(2.6, 0.36, 1.75, mat("#8A5A44", 0.95), 0, 0.18, 0));
  bed.add(box(2.6, 0.85, 0.12, mat(PAL.woodDark, 0.9), 0, 0.62, -0.86));
  const blanket = box(2.35, 0.15, 1.55, matTex(texBlanket(), 0.98), 0.12, 0.43, 0.04);
  blanket.rotation.y = 0.09;
  const fold = box(1.15, 0.18, 1.3, matTex(texBlanket(), 0.98), -0.55, 0.54, -0.02);
  fold.rotation.set(0.07, 0.34, 0.06);
  const drape = box(0.85, 0.5, 0.1, matTex(texBlanket(), 0.98), 1.05, 0.28, 0.72);
  drape.rotation.x = 0.18;
  bed.add(blanket, fold, drape);
  const pillow = buildBantal("#FFF6E0", 1.05);
  pillow.position.set(-0.85, 0.42, -0.4);
  pillow.rotation.y = 0.35;
  const pillow2 = buildBantal(PAL.mustardLight, 0.9);
  pillow2.position.set(0.55, 0.05, 1.15);
  pillow2.rotation.set(0, 0.8, 0.12);
  const bolster = cyl(0.17, 0.17, 0.95, mat(PAL.chili, 0.95), 0.8, 0.55, 0.35);
  bolster.rotation.z = Math.PI / 2; bolster.rotation.y = 0.25;
  bed.add(pillow, pillow2, bolster);
  bed.position.set(-1.85, 0, -1.35);
  bed.rotation.y = 0.03;
  g.add(bed);
  // rak kanan belakang: buku, dumbbell berdebu, sepatu berdebu
  const shelf = shelfUnit(1.55, 3);
  shelf.position.set(2.55, 0, backZ + 0.42);
  g.add(shelf);
  booksOnShelf(g, 2.02, 1.42, backZ + 0.42, 6);
  const dumb = buildDumbbellBerdebu(0.95);
  dumb.position.set(2.62, 0.82, backZ + 0.42);
  g.add(dumb);
  const shoes = buildSepatuBerdebu(1.05);
  shoes.position.set(2.5, 0.12, backZ + 0.48);
  g.add(shoes);
  // karpet tengah
  const carpet = box(3.1, 0.035, 2.7, matTex(texCarpet(), 0.98), 0.15, 0.018, 0.35);
  carpet.castShadow = false;
  g.add(carpet);
  // tumpukan baju + piring gorengan di lantai
  const clothes = new THREE.Group();
  clothes.add(sph(0.34, mat(PAL.mustard, 0.98), 0, 0.12, 0, 1.25, 0.45, 1));
  clothes.add(sph(0.28, mat(PAL.tealLight, 0.98), 0.22, 0.2, 0.1, 1.15, 0.42, 1));
  clothes.add(sph(0.24, mat("#F0E2C8", 0.98), -0.2, 0.22, -0.06, 1.1, 0.4, 1));
  clothes.position.set(-2.95, 0, 0.75);
  g.add(clothes);
  const gorengan = buildGorengan(1.15);
  gorengan.position.set(-1.15, 0.04, 1.05);
  g.add(gorengan);
  // meja foreground kanan dekat kamera: es kopi, alarm, HP
  const desk = buildMeja(1.65, 0.9, 0.94);
  desk.position.set(2.35, 0, 2.35);
  desk.rotation.y = -0.22;
  g.add(desk);
  const kopi = buildEsKopi(1.5);
  kopi.position.set(1.95, 0.98, 2.5);
  g.add(kopi);
  const alarm = buildJamAlarm(1.05);
  alarm.position.set(2.75, 0.98, 2.2);
  alarm.rotation.y = -0.35;
  g.add(alarm);
  const hp = buildHp("alarmTidur", 0.42);
  hp.position.set(2.35, 1.0, 2.72);
  hp.rotation.set(-Math.PI / 2 + 0.25, 0, 0.4);
  g.add(hp);
  const chair = buildKursi();
  chair.position.set(2.0, 0, 1.3);
  chair.rotation.y = 2.6;
  g.add(chair);
  // tanaman foreground kiri
  const plant = buildTanaman(1.25);
  plant.position.set(-3.0, 0, 2.6);
  g.add(plant);
  hangingAt(g, ups, -0.4, 0.4, ceilY, 0.85, PAL.teal);
  hangingAt(g, ups, 2.2, 2.1, ceilY, 0.7, PAL.mustard);
  const dust = buildPartikel(70, [6.4, 3.2, 5.5], "#FFE9B0", 0.03);
  dust.position.set(0, 0.4, 0.4);
  g.add(dust);
  ups.push(drift(dust));
  return withUpdate(g, ups);
}

/** ENV_WARUNG_KOPI: counter, menu board generik, meja kursi, jendela. */
export function buildWarungKopi() {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const { ceilY, backZ } = roomShell(g, {
    wall: "#F3E4C6", side: "#EAD9B8", wainscot: PAL.tealDark,
    floor: matTex(texTiles("#FFF6E2", "#9CC9BC", 4, 4), 0.7),
  });
  // menu board besar di dinding belakang
  const menu = posterFrame(texMenuKafe(), 1.55, 1.94);
  menu.position.set(-1.55, 2.72, backZ + 0.16);
  g.add(menu);
  const win = shutterWindow(1.25, 1.6);
  win.position.set(2.35, 2.6, backZ + 0.14);
  g.add(win);
  // counter panjang
  const counter = new THREE.Group();
  counter.add(box(4.6, 1.08, 0.85, mat(PAL.tealDark, 0.8), 0, 0.54, 0));
  counter.add(box(4.8, 0.09, 1.0, matTex(texWoodFloor(2, 1), 0.75), 0, 1.13, 0));
  for (let i = 0; i < 6; i++) {
    counter.add(box(0.62, 0.82, 0.05, mat(PAL.teal, 0.85), -1.9 + i * 0.76, 0.52, 0.45));
  }
  counter.position.set(-0.55, 0, backZ + 0.95);
  g.add(counter);
  // deretan es kopi + gelas + toples di counter
  for (let i = 0; i < 3; i++) {
    const kopi = buildEsKopi(1.35);
    kopi.position.set(-2.15 + i * 0.52, 1.18, backZ + 0.82);
    g.add(kopi);
  }
  for (let i = 0; i < 4; i++) {
    const cup = cyl(0.09, 0.065, 0.16, mat("#FFFFFF", 0.5), 0.55 + i * 0.24, 1.26 + (i % 2) * 0.05, backZ + 0.8, 20);
    g.add(cup);
  }
  for (let i = 0; i < 3; i++) {
    const jar = cyl(0.14, 0.14, 0.34, new THREE.MeshStandardMaterial({
      color: "#FFF6E2", transparent: true, opacity: 0.55, roughness: 0.2,
    }), 1.15 + i * 0.36, 1.35, backZ + 1.12, 20);
    const fillJar = cyl(0.125, 0.125, 0.24, mat(["#4A2C14", PAL.mustard, PAL.chili][i], 0.8),
      1.15 + i * 0.36, 1.3, backZ + 1.12, 20);
    const lidJar = cyl(0.15, 0.15, 0.05, mat(PAL.woodDark, 0.8), 1.15 + i * 0.36, 1.55, backZ + 1.12, 20);
    g.add(jar, fillJar, lidJar);
  }
  // rak dinding atas counter
  const shelf = shelfUnit(2.2, 1);
  shelf.position.set(0.85, 2.35, backZ + 0.34);
  g.add(shelf);
  for (let i = 0; i < 5; i++) {
    g.add(cyl(0.085, 0.065, 0.2, mat([PAL.mustard, PAL.chili, PAL.teal, "#FFFFFF", PAL.tealLight][i], 0.55),
      0.05 + i * 0.4, 2.58, backZ + 0.34, 18));
  }
  // meja kursi tengah
  const tableSet = (x: number, z: number, rot: number) => {
    const set = new THREE.Group();
    const top = cyl(0.55, 0.55, 0.06, matTex(texWoodFloor(1, 1), 0.8), 0, 0.92, 0, 28);
    const legT = cyl(0.05, 0.07, 0.9, mat(PAL.ink, 0.6), 0, 0.46, 0, 14);
    const baseT = cyl(0.32, 0.36, 0.05, mat(PAL.ink, 0.6), 0, 0.025, 0, 24);
    set.add(top, legT, baseT);
    const k = buildEsKopi(1.25);
    k.position.set(0.18, 0.95, 0.12);
    set.add(k);
    const gr = buildGorengan(0.95);
    gr.position.set(-0.2, 0.95, -0.08);
    set.add(gr);
    for (const s of [-1, 1]) {
      const ch = buildKursi(PAL.teal);
      ch.position.set(s * 0.85, 0, 0.1 * s);
      ch.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      set.add(ch);
    }
    set.position.set(x, 0, z);
    set.rotation.y = rot;
    g.add(set);
  };
  tableSet(-2.05, 0.55, 0.3);
  tableSet(2.15, 0.15, -0.25);
  // poster promo + tanaman + meja foreground
  const promo = buildPosterPromo(1.05);
  promo.position.set(3.05, 0, 1.55);
  promo.rotation.y = -0.5;
  g.add(promo);
  const plant = buildTanaman(1.35);
  plant.position.set(-3.05, 0, 2.45);
  g.add(plant);
  const fgTable = buildMeja(1.7, 0.85, 0.9);
  fgTable.position.set(2.05, 0, 2.65);
  fgTable.rotation.y = 0.18;
  g.add(fgTable);
  const fgKopi = buildEsKopi(1.35);
  fgKopi.position.set(1.7, 0.94, 2.7);
  g.add(fgKopi);
  const fgGeprek = buildAyamGeprek(1.1);
  fgGeprek.position.set(2.4, 0.94, 2.6);
  g.add(fgGeprek);
  hangingAt(g, ups, -1.7, 0.5, ceilY, 0.9, PAL.mustard);
  hangingAt(g, ups, 1.6, 0.9, ceilY, 0.9, PAL.teal);
  const dust = buildPartikel(60, [6.4, 3, 5.5], "#FFE9B0", 0.028);
  dust.position.set(0, 0.5, 0.5);
  g.add(dust);
  ups.push(drift(dust));
  return withUpdate(g, ups);
}

/** ENV_WARUNG_GEPREK: etalase kaca, meja, poster promo generik. */
export function buildWarungGeprek() {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const { ceilY, backZ } = roomShell(g, {
    wall: "#FFF0D6", side: "#F7E3BC", wainscot: PAL.chiliDark,
    floor: matTex(texTiles("#FFF6E2", "#E8B45E", 4, 4), 0.7),
  });
  const menu = posterFrame(texMenuGeprek(), 1.5, 1.88);
  menu.position.set(2.15, 2.72, backZ + 0.16);
  g.add(menu);
  const win = shutterWindow(1.2, 1.55);
  win.position.set(-2.6, 2.62, backZ + 0.14);
  g.add(win);
  // etalase kaca berisi nampan ayam dan gorengan
  const etalase = new THREE.Group();
  etalase.add(box(3.1, 0.95, 0.95, mat(PAL.chiliDark, 0.8), 0, 0.48, 0));
  etalase.add(box(3.25, 0.08, 1.05, matTex(texWoodFloor(2, 1), 0.75), 0, 1.0, 0));
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#DFF2FA", transparent: true, opacity: 0.22, roughness: 0.12, side: THREE.DoubleSide,
  });
  const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.85), glassMat);
  glassFront.position.set(0, 1.48, 0.48);
  const glassTop = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.95), glassMat);
  glassTop.rotation.x = -Math.PI / 2;
  glassTop.position.set(0, 1.92, 0);
  etalase.add(glassFront, glassTop);
  for (const s of [-1, 1]) {
    const glassSide = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.85), glassMat);
    glassSide.rotation.y = Math.PI / 2;
    glassSide.position.set(s * 1.5, 1.48, 0);
    etalase.add(glassSide);
    etalase.add(box(0.06, 0.9, 0.06, mat("#8A929C", 0.4, 0.6), s * 1.5, 1.48, 0.48));
  }
  etalase.add(box(3.05, 0.06, 0.06, mat("#8A929C", 0.4, 0.6), 0, 1.92, 0.48));
  // nampan ayam goreng bertumpuk
  for (let tray = 0; tray < 3; tray++) {
    const tx = -1.0 + tray * 1.0;
    etalase.add(box(0.88, 0.05, 0.72, mat("#C9D4DA", 0.4, 0.5), tx, 1.08, 0));
    for (let i = 0; i < 6; i++) {
      const piece = sph(0.11, mat(i % 2 ? "#C97A34" : "#E09A4A", 0.85),
        tx - 0.26 + (i % 3) * 0.26, 1.17 + Math.floor(i / 3) * 0.11, -0.14 + (i % 2) * 0.28,
        1.2, 0.72, 1);
      etalase.add(piece);
    }
  }
  // mangkuk sambal di atas etalase
  for (let i = 0; i < 3; i++) {
    const bowl = cyl(0.17, 0.1, 0.11, mat("#FFFFFF", 0.4), -0.85 + i * 0.85, 2.0, 0.18, 24);
    const sambal = sph(0.14, mat(PAL.chili, 0.5), -0.85 + i * 0.85, 2.06, 0.18, 1, 0.45, 1);
    etalase.add(bowl, sambal);
  }
  etalase.position.set(-0.75, 0, backZ + 1.05);
  g.add(etalase);
  // poster promo berdiri + bangku panjang
  const promo = buildPosterPromo(1.15);
  promo.position.set(2.95, 0, 0.7);
  promo.rotation.y = -0.45;
  g.add(promo);
  const bench = new THREE.Group();
  bench.add(box(2.6, 0.09, 0.5, matTex(texWoodFloor(2, 1), 0.85), 0, 0.58, 0));
  for (const s of [-1, 1]) bench.add(box(0.1, 0.58, 0.44, mat(PAL.woodDark, 0.9), s * 1.15, 0.29, 0));
  bench.position.set(-2.15, 0, 0.85);
  bench.rotation.y = 0.12;
  g.add(bench);
  // meja makan tengah kanan
  const meja = buildMeja(1.6, 0.9, 0.92);
  meja.position.set(1.55, 0, 0.55);
  meja.rotation.y = -0.14;
  g.add(meja);
  const geprek = buildAyamGeprek(1.25);
  geprek.position.set(1.3, 0.96, 0.6);
  g.add(geprek);
  const kopi = buildEsKopi(1.4);
  kopi.position.set(1.95, 0.96, 0.42);
  g.add(kopi);
  for (const [x, z, r] of [[0.75, 1.25, 2.9], [2.3, 1.3, -2.8]] as const) {
    const ch = buildKursi(PAL.chili);
    ch.position.set(x, 0, z);
    ch.rotation.y = r;
    g.add(ch);
  }
  // foreground: meja rendah + piring geprek besar + tanaman
  const fg = buildMeja(1.8, 0.85, 0.82);
  fg.position.set(-1.7, 0, 3.05);
  fg.rotation.y = 0.22;
  g.add(fg);
  const fgGeprek = buildAyamGeprek(1.45);
  fgGeprek.position.set(-1.95, 0.86, 3.05);
  g.add(fgGeprek);
  const fgKopi = buildEsKopi(1.6);
  fgKopi.position.set(-1.15, 0.86, 3.2);
  g.add(fgKopi);
  const plant = buildTanaman(1.2, PAL.tealDark);
  plant.position.set(3.05, 0, 2.7);
  g.add(plant);
  hangingAt(g, ups, -1.2, 0.6, ceilY, 0.85, PAL.chili);
  hangingAt(g, ups, 1.9, 1.1, ceilY, 0.8, PAL.mustard);
  const dust = buildPartikel(55, [6.4, 3, 5.5], "#FFE9B0", 0.028);
  dust.position.set(0, 0.5, 0.5);
  g.add(dust);
  ups.push(drift(dust));
  return withUpdate(g, ups);
}

/** ENV_TONGKRONGAN_MALAM: teras warung, lampu hangat berderet. */
export function buildTongkronganMalam() {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const { ceilY, backZ } = roomShell(g, {
    wall: "#C9B28A", side: "#B89F74", wainscot: PAL.tealDark,
    floor: matTex(texTiles("#E8DCC0", "#7A9A8A", 4, 4), 0.75),
    ceilY: 4.0,
  });
  // shutter warung tertutup separuh + papan nama generik
  const shutter = new THREE.Group();
  shutter.add(box(3.4, 2.5, 0.1, mat("#7E8A92", 0.55, 0.35), 0, 0, 0));
  for (let i = 0; i < 11; i++) {
    shutter.add(box(3.4, 0.07, 0.05, mat("#5E6A72", 0.55, 0.35), 0, -1.1 + i * 0.22, 0.06));
  }
  shutter.position.set(-1.15, 1.85, backZ + 0.2);
  g.add(shutter);
  const shutterPoster = posterFrame(texPosterPromo(), 0.72, 0.96);
  shutterPoster.position.set(-2.35, 2.05, backZ + 0.32);
  shutterPoster.rotation.z = 0.05;
  g.add(shutterPoster);
  const sign = posterFrame(texMenuKafe(), 1.05, 1.31);
  sign.position.set(1.82, 2.62, backZ + 0.16);
  g.add(sign);
  const win = shutterWindow(1.05, 1.4, "#FFD98A");
  win.position.set(1.82, 1.32, backZ + 0.14);
  g.add(win);
  // awning teras
  const awning = box(7.2, 0.09, 2.2, matTex(texRoof(4, 1), 0.9), 0, ceilY - 0.35, backZ + 1.25);
  awning.rotation.x = 0.22;
  g.add(awning);
  for (const s of [-1, 1]) {
    g.add(cyl(0.07, 0.09, ceilY - 0.55, mat(PAL.woodDark, 0.9), s * 3.25, (ceilY - 0.55) / 2, backZ + 2.15, 12));
  }
  // lampu deret gantung melengkung
  const bulbMat = new THREE.MeshStandardMaterial({
    color: "#FFE9B0", emissive: "#FFB84D", emissiveIntensity: 2.4, roughness: 0.4,
  });
  const stringGroup = new THREE.Group();
  for (let row = 0; row < 2; row++) {
    const zRow = -0.4 + row * 1.9;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const x = -3.3 + (i / 24) * 6.6;
      const y = ceilY - 0.55 - Math.sin((i / 24) * Math.PI) * 0.42;
      pts.push(new THREE.Vector3(x, y, zRow));
    }
    const wire = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: "#2B2135" }),
    );
    stringGroup.add(wire);
    for (let i = 1; i < 12; i++) {
      const x = -3.3 + (i / 12) * 6.6;
      const y = ceilY - 0.55 - Math.sin((i / 12) * Math.PI) * 0.42;
      const bulb = sph(0.055, bulbMat, x, y - 0.09, zRow);
      bulb.castShadow = false;
      stringGroup.add(bulb);
      stringGroup.add(cyl(0.012, 0.012, 0.07, mat(PAL.ink, 0.6), x, y - 0.02, zRow, 8));
    }
  }
  g.add(stringGroup);
  ups.push(sway(stringGroup, 0.7, 0.012));
  const warm = new THREE.PointLight("#FFC978", 9, 8.5, 1.7);
  warm.position.set(0, 2.6, 0.6);
  g.add(warm);
  // bangku panjang + meja rendah tongkrongan
  const benchSet = (x: number, z: number, rot: number) => {
    const set = new THREE.Group();
    for (const s of [-1, 1]) {
      const bench = new THREE.Group();
      bench.add(box(2.5, 0.09, 0.48, matTex(texWoodFloor(2, 1), 0.85), 0, 0.56, 0));
      for (const bx of [-1.05, 1.05]) bench.add(box(0.1, 0.56, 0.42, mat(PAL.woodDark, 0.9), bx, 0.28, 0));
      bench.position.set(0, 0, s * 0.85);
      set.add(bench);
    }
    const table = buildMeja(1.9, 0.8, 0.78);
    set.add(table);
    const k1 = buildEsKopi(1.35); k1.position.set(-0.55, 0.82, 0.1); set.add(k1);
    const k2 = buildEsKopi(1.35); k2.position.set(0.45, 0.82, -0.12); set.add(k2);
    const gr = buildGorengan(1.2); gr.position.set(0, 0.82, 0.05); set.add(gr);
    const hp = buildHp("chatTeman", 0.4);
    hp.position.set(0.78, 0.84, 0.18);
    hp.rotation.set(-Math.PI / 2 + 0.2, 0, -0.5);
    set.add(hp);
    set.position.set(x, 0, z);
    set.rotation.y = rot;
    g.add(set);
  };
  benchSet(-0.9, 0.35, 0.08);
  benchSet(2.85, 3.0, -0.5);
  const plant = buildTanaman(1.45);
  plant.position.set(-3.05, 0, 2.55);
  g.add(plant);
  const plant2 = buildTanaman(1.05, PAL.tealDark);
  plant2.position.set(3.1, 0, -0.9);
  g.add(plant2);
  const flies = buildPartikel(46, [6.6, 2.6, 5.5], "#FFD98A", 0.04);
  flies.position.set(0, 0.7, 0.7);
  g.add(flies);
  ups.push(drift(flies, 0.2));
  return withUpdate(g, ups);
}

/** ENV_RUANG_PODCAST basis: meja, poster kata bijak, jendela. */
export function buildRuangPodcastBase() {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const { ceilY, backZ } = roomShell(g, {
    wall: "#EFF6F3", side: "#E2EFE9", wainscot: PAL.teal,
    floor: matTex(texTiles("#FFFFFF", "#BFE0D6", 5, 5), 0.55),
  });
  const posterBijak = posterFrame(texPosterKataBijak(), 0.95, 1.27);
  posterBijak.position.set(-0.35, 2.78, backZ + 0.16);
  g.add(posterBijak);
  const win = shutterWindow(1.3, 1.7, "#EAF6FF");
  win.position.set(2.3, 2.6, backZ + 0.14);
  g.add(win);
  const clock = clockWall();
  clock.position.set(-2.6, 3.2, backZ + 0.16);
  g.add(clock);
  // meja periksa kanan dengan seprai kertas dan bantal
  const exam = new THREE.Group();
  exam.add(box(2.5, 0.18, 0.95, mat(PAL.teal, 0.85), 0, 0.92, 0));
  exam.add(box(2.3, 0.05, 0.8, mat("#FFFFFF", 0.9), 0.05, 1.04, 0));
  exam.add(box(2.2, 0.75, 0.8, mat("#DCE6E2", 0.8), 0, 0.45, 0));
  for (let i = 0; i < 3; i++) {
    exam.add(box(0.6, 0.55, 0.04, mat("#C4D6D0", 0.8), -0.7 + i * 0.7, 0.45, 0.42));
    exam.add(sph(0.028, mat(PAL.ink, 0.5), -0.7 + i * 0.7, 0.45, 0.46));
  }
  const headRest = box(0.62, 0.14, 0.85, mat(PAL.tealDark, 0.85), -1.05, 1.08, 0);
  headRest.rotation.z = 0.28;
  exam.add(headRest);
  const pillow = buildBantal("#FFFFFF", 0.85);
  pillow.position.set(-0.95, 1.08, 0);
  pillow.rotation.y = 0.15;
  exam.add(pillow);
  // gulungan kertas di ujung meja periksa
  const roll = cyl(0.11, 0.11, 0.7, mat("#FFFFFF", 0.9), 1.18, 1.12, 0, 20);
  roll.rotation.x = Math.PI / 2;
  exam.add(roll);
  exam.position.set(1.85, 0, -1.15);
  exam.rotation.y = -0.06;
  g.add(exam);
  // meja dokter kiri + kursi
  const desk = buildMeja(1.7, 0.9, 0.94);
  desk.position.set(-2.25, 0, -1.35);
  desk.rotation.y = 0.1;
  g.add(desk);
  const laptopBase = box(0.52, 0.035, 0.36, mat("#8A929C", 0.45, 0.4), -2.35, 0.99, -1.3);
  const laptopScreen = box(0.52, 0.36, 0.03, mat(PAL.ink, 0.45), -2.35, 1.16, -1.48);
  laptopScreen.rotation.x = -0.22;
  const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.3),
    new THREE.MeshStandardMaterial({ color: "#DFF2FA", emissive: "#BFE3F2", emissiveIntensity: 0.8 }));
  screenGlow.position.set(-2.35, 1.17, -1.46);
  screenGlow.rotation.x = -0.22;
  g.add(laptopBase, laptopScreen, screenGlow);
  const chairD = buildKursi(PAL.tealDark);
  chairD.position.set(-2.2, 0, -0.45);
  chairD.rotation.y = Math.PI + 0.25;
  g.add(chairD);
  // rak botol dan kotak obat generik
  const shelf = shelfUnit(1.35, 3);
  shelf.position.set(-3.0, 0, 0.55);
  shelf.rotation.y = Math.PI / 2;
  g.add(shelf);
  for (let lvl = 0; lvl < 3; lvl++) {
    for (let i = 0; i < 4; i++) {
      const bottle = cyl(0.055, 0.055, 0.24,
        mat([PAL.tealLight, PAL.mustardLight, "#FFFFFF", "#F2B8C6"][(lvl + i) % 4], 0.4),
        -3.0, 0.85 + lvl * 0.62, 0.12 + i * 0.28, 14);
      g.add(bottle);
      g.add(cyl(0.04, 0.04, 0.05, mat(PAL.ink, 0.6), -3.0, 0.99 + lvl * 0.62, 0.12 + i * 0.28, 12));
    }
  }
  // timbangan + pengukur tinggi di dinding
  const timbangan = buildTimbangan(1.25);
  timbangan.position.set(0.55, 0, -1.95);
  g.add(timbangan);
  const heightBar = new THREE.Group();
  heightBar.add(box(0.16, 2.1, 0.06, mat("#FFFFFF", 0.7), 0, 1.05, 0));
  for (let i = 0; i < 10; i++) {
    heightBar.add(box(i % 5 === 0 ? 0.14 : 0.09, 0.025, 0.03, mat(PAL.ink, 0.6),
      0, 0.25 + i * 0.19, 0.04));
  }
  heightBar.add(box(0.34, 0.05, 0.2, mat(PAL.teal, 0.7), 0, 1.78, 0.1));
  heightBar.position.set(1.25, 0, backZ + 0.24);
  g.add(heightBar);
  // foreground: meja kecil + tanaman + kursi pasien
  const fg = buildMeja(1.55, 0.8, 0.88);
  fg.position.set(2.5, 0, 2.75);
  fg.rotation.y = -0.2;
  g.add(fg);
  const plant = buildTanaman(1.15, "#FFFFFF");
  plant.position.set(2.15, 0.92, 2.8);
  g.add(plant);
  const chairP = buildKursi(PAL.teal);
  chairP.position.set(-2.35, 0, 2.35);
  chairP.rotation.y = 2.75;
  g.add(chairP);
  const plantFg = buildTanaman(1.3);
  plantFg.position.set(-3.05, 0, 3.0);
  g.add(plantFg);
  hangingAt(g, ups, 0, 0.3, ceilY, 0.8, "#FFFFFF");
  hangingAt(g, ups, -2.2, 2.0, ceilY, 0.65, PAL.teal);
  const dust = buildPartikel(45, [6.4, 3, 5.5], "#EAF6FF", 0.026);
  dust.position.set(0, 0.5, 0.5);
  g.add(dust);
  ups.push(drift(dust));
  return withUpdate(g, ups);
}

function houseUnit(wallColor: string, roofColor: string) {
  const g = new THREE.Group();
  g.add(box(2.6, 2.2, 2.0, matTex(texPlaster(wallColor, 1, 1), 0.95), 0, 1.1, 0));
  g.add(box(2.6, 0.5, 2.02, mat(PAL.tealDark, 0.9), 0, 0.25, 0));
  const roof = cone(2.15, 1.15, matTex(texRoof(3, 1), 0.9), 0, 2.78, 0, 4);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.18, 1, 0.92);
  g.add(roof);
  g.add(box(0.72, 1.45, 0.08, mat(roofColor, 0.85), -0.55, 0.95, 1.02));
  g.add(sph(0.045, mat(PAL.mustard, 0.4, 0.5), -0.3, 0.95, 1.08));
  const win = shutterWindow(0.78, 0.95, "#FFF3DC");
  win.position.set(0.62, 1.45, 1.04);
  win.scale.setScalar(0.9);
  g.add(win);
  // teras kecil + pot
  g.add(box(2.7, 0.12, 0.85, matTex(texTiles("#FFF6E2", "#9CC9BC", 3, 1), 0.75), 0, 0.06, 1.35));
  const plant = buildTanaman(0.8);
  plant.position.set(1.05, 0.12, 1.45);
  g.add(plant);
  return g;
}

/** ENV_JALAN_PAGI: jalan kampung pagi, rumah, pohon, pagar, daun.
 *  Karakter berpijak di jalur tanah tengah dengan bayangan blob. */
export function buildJalanPagi() {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  const grass = box(26, 0.12, 30, matTex(texGrass(6, 6), 1), 0, -0.06, -6);
  grass.castShadow = false;
  g.add(grass);
  const path = box(3.4, 0.06, 26, matTex(texDirt(2, 8), 1), 0, 0.015, -5);
  path.castShadow = false;
  g.add(path);
  // batu pijakan di jalur
  for (let i = 0; i < 9; i++) {
    const stone = cyl(0.42, 0.48, 0.07, mat("#B8AC96", 0.95),
      (i % 2 === 0 ? -0.45 : 0.45), 0.055, 3.6 - i * 1.55, 18);
    stone.scale.set(1.25, 1, 0.9);
    g.add(stone);
  }
  // rumah berderet dua sisi
  const houses: [number, number, number, string, string][] = [
    [-4.6, -1.5, 0.5, "#F7EAD0", PAL.teal],
    [4.7, -2.6, -0.55, "#FDEBD2", PAL.chili],
    [-5.0, -6.4, 0.42, "#EAF3EC", PAL.tealDark],
    [5.1, -7.6, -0.45, "#FFF3DC", "#7A5AA8"],
    [-5.4, -11.5, 0.35, "#F7E3BC", PAL.chiliDark],
    [5.5, -12.6, -0.38, "#F0E8D8", PAL.teal],
  ];
  for (const [x, z, rot, wall, door] of houses) {
    const house = houseUnit(wall, door);
    house.position.set(x, 0, z);
    house.rotation.y = rot;
    g.add(house);
  }
  // pagar kayu dua sisi jalur
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const z = 4.2 - i * 1.35;
      if (i === 4 || i === 8) continue; // celah gerbang
      const post = box(0.11, 0.95, 0.11, mat(PAL.woodDark, 0.92), side * 2.15, 0.48, z);
      post.rotation.z = side * (i % 3 === 0 ? 0.05 : -0.03);
      g.add(post);
      if (i < 11 && i !== 3 && i !== 7) {
        for (const y of [0.42, 0.78]) {
          const rail = box(0.07, 0.11, 1.38, mat(PAL.wood, 0.92), side * 2.15, y, z - 0.67);
          g.add(rail);
        }
      }
    }
  }
  // pohon + semak + bunga
  const trees: [number, number, number][] = [
    [-3.4, 1.8, 4.0], [3.6, -0.6, 3.5], [-3.8, -4.4, 4.4],
    [4.0, -5.4, 3.9], [-4.2, -9.2, 4.6], [4.4, -10.4, 4.2],
  ];
  trees.forEach(([x, z, h], i) => {
    const tree = buildPohon(h, i % 2 ? PAL.leaf : "#5C8A46");
    tree.position.set(x, 0, z);
    tree.rotation.y = i * 0.9;
    g.add(tree);
    ups.push(sway(tree, i * 1.3, 0.008));
  });
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const bush = sph(0.34, mat(i % 3 ? PAL.leaf : "#5C8A46", 0.95),
      side * (2.6 + (i % 4) * 0.35), 0.26, 3.8 - i * 0.95, 1.2, 0.72, 1);
    g.add(bush);
    if (i % 3 === 0) {
      g.add(sph(0.09, mat(PAL.chili, 0.7), bush.position.x + 0.22, 0.48, bush.position.z + 0.12));
      g.add(sph(0.08, mat(PAL.mustard, 0.7), bush.position.x - 0.18, 0.44, bush.position.z - 0.1));
    }
  }
  // tiang lampu kampung
  for (const [x, z] of [[-2.5, -3.2], [2.5, -8.2]] as const) {
    g.add(cyl(0.055, 0.075, 3.6, mat(PAL.ink, 0.7), x, 1.8, z, 12));
    const armL = cyl(0.04, 0.04, 0.85, mat(PAL.ink, 0.7), x + (x < 0 ? 0.36 : -0.36), 3.55, z, 10);
    armL.rotation.z = Math.PI / 2;
    g.add(armL);
    const lampHead = cone(0.24, 0.22, mat(PAL.tealDark, 0.6), x + (x < 0 ? 0.72 : -0.72), 3.52, z, 20);
    const bulb = sph(0.09, new THREE.MeshStandardMaterial({
      color: "#FFE9B0", emissive: "#FFD98A", emissiveIntensity: 0.9,
    }), x + (x < 0 ? 0.72 : -0.72), 3.4, z);
    bulb.castShadow = false;
    g.add(lampHead, bulb);
  }
  // foreground: daun dan pagar dekat kamera di sudut frame
  const fgPlant = buildTanaman(1.7);
  fgPlant.position.set(-2.7, 0, 4.6);
  g.add(fgPlant);
  const fgPlant2 = buildTanaman(1.35, PAL.tealDark);
  fgPlant2.position.set(2.85, 0, 4.9);
  g.add(fgPlant2);
  // partikel daun jatuh
  const leaves = buildPartikel(80, [9, 4.5, 14], "#A8D878", 0.055);
  leaves.position.set(0, 0.4, -3);
  g.add(leaves);
  ups.push(drift(leaves, 0.16));
  return withUpdate(g, ups);
}

/** Bungkus environment dasar plus prop tambahan, update diteruskan. */
function wrapEnv(base: THREE.Group, extra: (g: THREE.Group, ups: Updater[]) => void) {
  const g = new THREE.Group();
  const ups: Updater[] = [];
  g.add(base);
  const baseUpdate = base.userData.update as Updater | undefined;
  if (baseUpdate) ups.push(baseUpdate);
  extra(g, ups);
  return withUpdate(g, ups);
}
/** ENV_MEJA_UPLOAD: kamar Rohman plus ring light dan laptop di meja. */
export function buildMejaUpload() {
  return wrapEnv(buildKamarRohman(), (g, ups) => {
    const ring = buildRingLight(1.05);
    ring.position.set(1.55, 0, 1.65);
    ring.rotation.y = -0.4;
    g.add(ring);
    const laptop = buildLaptop("upload", 1.5);
    laptop.position.set(2.3, 0.98, 2.35);
    laptop.rotation.y = -0.5;
    g.add(laptop);
    const papan = buildPapanVisi(0.95);
    papan.position.set(-2.5, 0, -1.7);
    papan.rotation.y = 0.35;
    g.add(papan);
    ups.push((t) => { ring.rotation.y = -0.4 + Math.sin(t * 0.8) * 0.05; });
  });
}
/** ENV_RUANG_PODCAST: meja podcast, mikrofon, papan visi, globe. */
export function buildRuangPodcast() {
  return wrapEnv(buildRuangPodcastBase(), (g, ups) => {
    const mic = buildMikrofon(1.5);
    mic.position.set(0.68, 0.92, 1.9);
    mic.rotation.y = -0.7;
    g.add(mic);
    const laptop = buildLaptop("podcast", 1.45);
    laptop.position.set(-0.52, 0.92, 2.05);
    laptop.rotation.y = 0.45;
    g.add(laptop);
    const globe = buildGlobe(0.95);
    globe.position.set(-2.45, 0, 0.9);
    g.add(globe);
    const ball = globe.userData.ball as THREE.Group;
    ups.push((t) => { ball.rotation.y = t * 0.35; });
    const cup = buildCangkir(1.15);
    cup.position.set(0.25, 0.92, 2.15);
    g.add(cup);
  });
}
