// The VOC world as one three.js scene: Maluku spice islands (nutmeg
// trees, volcano, spice table), the open sea (VOC fluyt ships, harbour,
// sea map), the VOC fort and Batavia town, the Banda islands (volcano,
// empty village), and the card props (seal, counter, timeline, stamp,
// question card). All from code (boxGeometry, cylinders, cones, planes,
// canvas-painted textures). NO GLB props anywhere. update(id, f, camera)
// poses everything for shot `id` at frame f (pure function of id + f).
// 21-shot board 2026-12-09 (story.ts). The people are staged by
// cast.ts (stage()), never built here. Deterministic seeded layout
// (seed 20261209 from story.ts). The waves scroll, the flags wave, the
// sails billow, the clouds drift, the volcano smoke rises, the ships bob.
// Fixed landmarks (story.ts): every environment is its own group at the
// origin, gated visible per shot in update(). The sea, sky and clouds are
// the shared backdrop of every shot, so no shot is ever a flat empty frame.
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex, cloudHD, water, grassHD, planksHD } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, focusAt, sealPhase, counterPhase, cannonPhase, stampPhase, glide, smooth } from "./story";

/** a Lambert box mesh, ready to place. */
const box = (w: number, h: number, d: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
/** a flat plane mesh (for walls, floors, canvas textures), double-sided. */
const plane = (w: number, h: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
};
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, seg = 10) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

// ---------------- canvas textures (all drawn from code, no images) ----------------
// VOC flag: orange-white-blue horizontal stripes with the VOC monogram
// (big V, O left, C right) in the centre white band. One design everywhere.
const flagTex = () => ctex("vocFlag", 256, 160, (g) => {
  g.fillStyle = "#E86A1A"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#F2EEE2"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#2A4A7A"; g.fillRect(0, 106, 256, 54);
  g.fillStyle = "#1A1A1A"; g.font = "800 58px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("VOC", 128, 96);
});
// Dutch flag (S18 swap): red-white-blue, no monogram.
const dutchFlagTex = () => ctex("dutchFlag", 256, 160, (g) => {
  g.fillStyle = "#A03028"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#F2EEE2"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#2A4A7A"; g.fillRect(0, 106, 256, 54);
});
// Cream sail with seams and a faint sun stain.
const sailTex = () => ctex("vocSail", 256, 256, (g) => {
  g.fillStyle = "#F2E8CE"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#C8B898"; g.lineWidth = 3;
  for (let y = 32; y < 256; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.fillStyle = "rgba(200,160,90,0.25)"; g.beginPath(); g.ellipse(128, 90, 70, 50, 0, 0, Math.PI * 2); g.fill();
});
// Old paper sea map: parchment, coastline blobs, gold route Maluku to Europe, compass.
const mapTex = () => ctex("vocMap", 1024, 640, (g) => {
  g.fillStyle = "#E8DCC0"; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = "#8A7A5A"; g.lineWidth = 4;
  g.fillStyle = "#7A9A6A";
  g.beginPath(); g.ellipse(820, 480, 130, 90, 0.4, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(180, 140, 150, 100, -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#5A7A8A";
  for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(300 + i * 42, 300 + Math.sin(i) * 40, 22, 14, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#C9A227"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(820, 480); g.quadraticCurveTo(500, 200, 180, 140); g.stroke();
  g.fillStyle = "#1A2433"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("MALUKU", 820, 600); g.fillText("EROPA", 180, 80);
  g.strokeStyle = "#1A2433"; g.lineWidth = 3;
  g.beginPath(); g.arc(512, 320, 46, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(512, 274); g.lineTo(512, 366); g.moveTo(466, 320); g.lineTo(558, 320); g.stroke();
});
// Generic big text plate: dark textured background, one line of text.
// Batch 1b: font di-auto-fit ke lebar kanvas (ukur dengan measureText,
// kecilkan sampai muat dengan margin 20 px tiap sisi). Batch 1: teks
// seperti "MENJAJAH?" (9 huruf) dan "MONOPOLI" (8 huruf) meluber
// keluar kanvas 512 px dan terpotong di tepi tekstur sendiri, bukan
// hanya di frustum.
const textPlate = (key: string, text: string, fg: string, bg: string, size = 150) => ctex(key, 512, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 40; i++) { g.fillRect((i * 97) % 512, (i * 61) % 256, 30, 18); }
  g.fillStyle = fg; g.textAlign = "center";
  let fs = size;
  g.font = `800 ${fs}px Poppins, sans-serif`;
  while (fs > 40 && g.measureText(text).width > 472) { fs -= 4; g.font = `800 ${fs}px Poppins, sans-serif`; }
  g.fillText(text, 256, 158);
});
// Red wax seal with gold text.
const sealTex = () => ctex("vocSeal21", 256, 256, (g) => {
  g.fillStyle = "#A02820"; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#C04030"; g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#E8C8A0"; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 88, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#F2E8CE"; g.font = "800 52px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("21", 128, 122); g.font = "800 40px Poppins, sans-serif"; g.fillText("TAHUN", 128, 172);
});
// Gold VOC coin face.
const coinTex = () => ctex("vocCoin", 256, 256, (g) => {
  g.fillStyle = "#C9A227"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#E8C85A"; g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#7A5A10"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 88, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#5A3A08"; g.font = "800 64px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("VOC", 128, 150);
});
// Question card (S19): dark blue, DAGANG gold left, MENJAJAH? dark red right, big ? centre.
// Batch 1b: ikon timbangan (kiri bawah, emas) dan meriam (kanan bawah, merah)
// digambar di kartu, sesuai storyboard (DAGANG = timbangan, MENJAJAH? = meriam).
const questionTex = () => ctex("vocQuestion", 1024, 640, (g) => {
  g.fillStyle = "#1E2A44"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 30; i++) { g.fillRect((i * 131) % 1024, (i * 97) % 640, 40, 24); }
  g.textAlign = "center";
  g.fillStyle = "#C9A227"; g.font = "800 96px Poppins, sans-serif"; g.fillText("DAGANG", 260, 300);
  g.fillStyle = "#A02820"; g.fillText("MENJAJAH?", 780, 300);
  g.fillStyle = "#F2EEE2"; g.font = "800 220px Poppins, sans-serif"; g.fillText("?", 512, 520);
  // timbangan: tiang + balok + dua piringan, emas
  g.strokeStyle = "#C9A227"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(150, 400); g.lineTo(150, 540); g.moveTo(80, 420); g.lineTo(220, 420); g.stroke();
  g.beginPath(); g.moveTo(80, 420); g.lineTo(60, 480); g.moveTo(80, 420); g.lineTo(100, 480); g.stroke();
  g.beginPath(); g.moveTo(220, 420); g.lineTo(200, 480); g.moveTo(220, 420); g.lineTo(240, 480); g.stroke();
  g.fillStyle = "#C9A227";
  g.beginPath(); g.arc(80, 490, 26, 0, Math.PI); g.fill();
  g.beginPath(); g.arc(220, 490, 26, 0, Math.PI); g.fill();
  // meriam: laras + dua roda, merah gelap
  g.fillStyle = "#A02820"; g.fillRect(800, 440, 140, 34);
  g.beginPath(); g.arc(810, 500, 26, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(900, 500, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#5A1A14"; g.beginPath(); g.arc(810, 500, 10, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(900, 500, 10, 0, Math.PI * 2); g.fill();
});
// Timeline plate (S17): 1602 to 1799 with ticks.
const timelineTex = () => ctex("vocTimeline", 1024, 256, (g) => {
  g.fillStyle = "#2A2418"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#C9A227"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(60, 128); g.lineTo(964, 128); g.stroke();
  g.fillStyle = "#F2E8CE"; g.font = "800 56px Poppins, sans-serif"; g.textAlign = "center";
  for (let i = 0; i <= 4; i++) {
    const x = 60 + i * 226, y = 1602 + i * 50;
    g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 156); g.stroke();
    g.fillText(String(y), x, 220);
  }
  g.fillStyle = "#A02820"; g.font = "800 64px Poppins, sans-serif"; g.fillText("1799", 964, 80);
});
// Soft white disc for smoke puffs and the sun.
const softDiscTex = () => ctex("vocSoftDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// ---------------- builders ----------------
type Ship = { g: THREE.Group; flag: THREE.Mesh; sails: THREE.Mesh[] };
const makeShip = (scale: number, big: boolean): Ship => {
  const g = new THREE.Group();
  const hullMat = lam("vocHull", () => ({ color: "#4A3220" }));
  const deckMat = lam("vocDeck", () => ({ color: "#6B4A2A" }));
  const mastMat = lam("vocMast", () => ({ color: "#3A2A1A" }));
  const hull = box(1.1 * scale, 0.5 * scale, 2.6 * scale, hullMat);
  hull.position.y = 0.25 * scale; g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.55 * scale, 0.9 * scale, 4), hullMat);
  bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(0, 0.3 * scale, 1.7 * scale);
  bow.castShadow = true; g.add(bow);
  const deck = box(1.0 * scale, 0.08 * scale, 2.4 * scale, deckMat);
  deck.position.y = 0.52 * scale; g.add(deck);
  const sails: THREE.Mesh[] = [];
  const sailMat = new THREE.MeshLambertMaterial({ map: sailTex(), side: THREE.DoubleSide });
  const mastZ: number[] = [-0.7, 0.6];
  if (big) mastZ.push(0.0);
  mastZ.forEach((mz, i) => {
    const mast = cyl(0.05 * scale, 0.07 * scale, (big ? 2.6 : 2.0) * scale, mastMat, 8);
    mast.position.set(0, 1.6 * scale, mz * scale); g.add(mast);
    const sail = plane(1.1 * scale, 1.2 * scale, sailMat);
    sail.position.set(0, (1.7 + (i % 2) * 0.1) * scale, mz * scale + 0.12 * scale);
    sail.layers.set(NOINK); g.add(sail); sails.push(sail);
  });
  const flag = plane(0.5 * scale, 0.32 * scale, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
  flag.position.set(0.28 * scale, 2.9 * scale, 0.6 * scale); flag.layers.set(NOINK); g.add(flag);
  return { g, flag, sails };
};

const makePalm = (h: number): { g: THREE.Group; fronds: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const trunk = cyl(0.09, 0.14, h, lam("vocPalmTrunk", () => ({ color: "#6B4A2A" })), 8);
  trunk.position.y = h / 2; trunk.rotation.z = 0.06; g.add(trunk);
  const fronds: THREE.Mesh[] = [];
  const leafA = lam("vocLeafA", () => ({ color: "#2E5A2E" }));
  const leafB = lam("vocLeafB", () => ({ color: "#4A7A3A" }));
  const geo = new THREE.SphereGeometry(1, 10, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const blade = new THREE.Mesh(geo, i % 2 ? leafA : leafB);
    blade.scale.set(1.1, 0.14, 0.4); blade.position.set(Math.cos(a) * 0.9, h + 0.1, Math.sin(a) * 0.9);
    blade.rotation.y = -a; blade.rotation.z = -0.4; blade.castShadow = true;
    g.add(blade); fronds.push(blade);
  }
  return { g, fronds };
};

const makeHouse = (w: number, h: number, d: number, wall: string, roofCol: string): THREE.Group => {
  const g = new THREE.Group();
  const walls = box(w, h, d, lam(`vocHouse_${wall}`, () => ({ color: wall })));
  walls.position.y = h / 2; g.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, h * 0.7, 4), lam(`vocRoof_${roofCol}`, () => ({ color: roofCol })));
  roof.position.y = h + h * 0.35; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  // Batch 1b: pintu terbuka + jendela supaya rumah terbaca sebagai rumah,
  // bukan kotak polos (S13/S14: "rumah terbaca kotak"). Pintu gelap
  // (lubang pintu) + daun pintu kayu terbuka 70 derajat di sisi engsel.
  const doorway = box(0.45, 0.75, 0.06, lam("vocDoorway", () => ({ color: "#1A120A" })));
  doorway.position.set(-0.15, 0.38, d / 2 + 0.01); g.add(doorway);
  const door = box(0.42, 0.72, 0.04, lam("vocDoor", () => ({ color: "#4A3220" })));
  door.position.set(-0.36, 0.37, d / 2 + 0.22); door.rotation.y = 1.2; g.add(door);
  const win = box(0.3, 0.3, 0.05, lam("vocWindow", () => ({ color: "#2A3444" })));
  win.position.set(0.42, 0.75, d / 2 + 0.01); g.add(win);
  return g;
};

const makeFort = (): { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Mesh[]; southWall: THREE.Mesh } => {
  const g = new THREE.Group();
  const stone = lam("vocFortStone", () => ({ color: "#8A7A64" }));
  const dark = lam("vocFortDark", () => ({ color: "#5A4A3A" }));
  const walls: [number, number, number, number, number, number][] = [
    [0, 0.9, -3, 7, 1.8, 0.6], [0, 0.9, 3, 7, 1.8, 0.6], [-3.4, 0.9, 0, 0.6, 1.8, 6], [3.4, 0.9, 0, 0.6, 1.8, 6],
  ];
  let southWall!: THREE.Mesh;
  walls.forEach(([x, y, z, w, h, d], i) => { const m = box(w, h, d, stone); m.position.set(x, y, z); g.add(m); if (i === 1) southWall = m; });
  const towers: [number, number][] = [[-3.4, -3], [3.4, -3], [-3.4, 3], [3.4, 3]];
  towers.forEach(([x, z]) => { const t = cyl(0.7, 0.8, 2.6, stone, 10); t.position.set(x, 1.3, z); g.add(t); });
  const cannons: THREE.Mesh[] = [];
  [-2, 0, 2].forEach((x) => {
    const c = cyl(0.14, 0.18, 1.1, lam("vocCannon", () => ({ color: "#1A1A1A" })), 8);
    c.rotation.x = Math.PI / 2 - 0.25; c.position.set(x, 2.0, -3); g.add(c); cannons.push(c);
  });
  const gate = box(1.4, 1.6, 0.3, dark); gate.position.set(0, 0.8, 3.1); g.add(gate);
  const pole = cyl(0.05, 0.06, 3.4, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
  pole.position.set(0, 3.2, 0); g.add(pole);
  const flag = plane(1.0, 0.62, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
  flag.position.set(0.55, 4.5, 0); flag.layers.set(NOINK); g.add(flag);
  return { g, flag, cannons, southWall };
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.MeshBasicMaterial;
  private skyTex: Record<Phase, THREE.Texture>;
  private fog = new THREE.Fog("#c8b8a8", 35, 450);
  private sunDisc: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private discCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number; sp: number }[] = [];
  private sea: THREE.Mesh; private seaTex: THREE.Texture;
  private maluku: THREE.Group; private laut: THREE.Group; private benteng: THREE.Group;
  private banda: THREE.Group; private props: THREE.Group;
  private flags: THREE.Mesh[] = [];
  private sails: THREE.Mesh[] = [];
  private smoke: THREE.Mesh[] = [];
  private fronds: THREE.Mesh[] = [];
  private mainShip: Ship; private smallShips: Ship[] = []; private fleetShips: Ship[] = []; private farShip: Ship;
  private fort!: { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Mesh[]; southWall: THREE.Mesh };
  private flagPole!: THREE.Mesh; private lautCannon!: THREE.Mesh;
  private fgPier!: THREE.Group; private fgPierS05!: THREE.Group;
  private map17x!: THREE.Mesh; private deskGroup!: THREE.Group;
  private deskFlagVoc!: THREE.Mesh; private deskFlagDutch!: THREE.Mesh;
  private nusantaraMap!: THREE.Mesh; private fortMarkers: THREE.Mesh[] = [];
  private spiceSacks!: THREE.Group; private townFlags: THREE.Texture[] = [];
  private deskPole!: THREE.Mesh;
  private mapPlane!: THREE.Mesh; private routeLine!: THREE.Mesh;
  private seal!: THREE.Mesh; private counterCv!: HTMLCanvasElement; private counterTex!: THREE.CanvasTexture;
  private counterPlane!: THREE.Mesh; private lastCounter = -1;
  private stamp!: THREE.Mesh; private dutchFlag!: THREE.Mesh; private vocFlagPole!: THREE.Mesh;
  private bataviaSign!: THREE.Mesh; private year1621!: THREE.Mesh; private big17x!: THREE.Mesh;
  private chestLid!: THREE.Mesh; private cannonPuff!: THREE.Mesh; private fallingTree!: THREE.Group;
  private panelScales!: THREE.Mesh; private panelLock!: THREE.Mesh; private panelMap!: THREE.Mesh;
  private dagangPlane!: THREE.Mesh; private menjajahPlane!: THREE.Mesh;
  private coinPile!: THREE.Group; private chest!: THREE.Group; private timelinePlane!: THREE.Mesh; private qcard!: THREE.Mesh;
  private m4 = new THREE.Matrix4(); private frustum = new THREE.Frustum();
  private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    // ---- lights ----
    this.hemi = new THREE.HemisphereLight("#b8c0d0", "#5a5044", 1.0); R.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#ffe0a8", 3.0);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.sun); R.add(this.sun.target);
    this.fill = new THREE.DirectionalLight("#5a6a9a", 0.5); R.add(this.fill); R.add(this.fill.target);
    this.rim = new THREE.DirectionalLight("#fff0d8", 0.7); R.add(this.rim); R.add(this.rim.target);
    // ---- sky dome (gradient per phase) + sun disc ----
    this.skyTex = {
      dawn: ctex("vocSky_dawn", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a6a98"); gr.addColorStop(0.55, "#7a90b8"); gr.addColorStop(0.8, "#e8b890"); gr.addColorStop(1, "#e8b890"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      day: ctex("vocSky_day", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4a648e"); gr.addColorStop(0.55, "#6a8ac0"); gr.addColorStop(0.8, "#b8c8e0"); gr.addColorStop(1, "#c8d8e8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      dusk: ctex("vocSky_dusk", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3458"); gr.addColorStop(0.55, "#5a4a78"); gr.addColorStop(0.8, "#d87858"); gr.addColorStop(1, "#f09048"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      grey: ctex("vocSky_grey", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#454e60"); gr.addColorStop(0.55, "#5f6a7e"); gr.addColorStop(0.8, "#8a94a4"); gr.addColorStop(1, "#9aa4b4"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
    };
    this.skyMat = new THREE.MeshBasicMaterial({ map: this.skyTex.day, side: THREE.BackSide, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 16, 12), this.skyMat);
    this.sky.layers.set(NOINK); R.add(this.sky);
    const discMat = new THREE.SpriteMaterial({ map: softDiscTex(), color: "#ffe0b0", transparent: true, fog: false, depthWrite: false });
    this.sunDisc = new THREE.Sprite(discMat); this.sunDisc.scale.set(60, 60, 1); this.sunDisc.layers.set(NOINK); R.add(this.sunDisc);
    // ---- clouds (six, drifting +x) ----
    this.cloudMaps = {
      dawn: [cloudHD(SEED + 1)], day: [cloudHD(SEED + 2)], dusk: [cloudHD(SEED + 3)], grey: [cloudHD(SEED + 4)],
    };
    for (let i = 0; i < 6; i++) {
      const base = { x: -36 + i * 13, y: 20 + (i % 3) * 4, z: -34 - (i % 2) * 8, w: 22 + (i % 3) * 6, h: 8 + (i % 2) * 2, op: 0.75 + (i % 3) * 0.07, sp: 0.55 + (i % 4) * 0.12 };
      this.cloudBase.push(base);
      const m = plane(base.w, base.h, new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[0], transparent: true, opacity: base.op, fog: false, depthWrite: false }));
      m.position.set(base.x, base.y, base.z); m.layers.set(NOINK); R.add(m); this.clouds.push(m);
    }
    // ---- sea (shared backdrop, scrolling) ----
    this.seaTex = water(); this.seaTex.wrapS = this.seaTex.wrapT = THREE.RepeatWrapping; this.seaTex.repeat.set(24, 24);
    this.sea = plane(400, 400, lam("vocSea", () => ({ color: "#2E5A6A", map: this.seaTex })));
    this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.05; R.add(this.sea);
    // ---- environment groups ----
    this.maluku = new THREE.Group(); this.laut = new THREE.Group(); this.benteng = new THREE.Group();
    this.banda = new THREE.Group(); this.props = new THREE.Group();
    R.add(this.maluku, this.laut, this.benteng, this.banda, this.props);
    this.buildMaluku(); this.buildLaut(); this.buildBenteng(); this.buildBanda(); this.buildProps();
    // Batch 1b: town flags for S06 (six towns, each its own flag:
    // Amsterdam, Middelburg, Delft, Rotterdam, Hoorn, Enkhuizen).
    // Batch 1: semua kapal memakai bendera VOC, padahal storyboard
    // minta tiap kapal berbendera kotanya sendiri.
    const townCols: [string, string][] = [
      ["#A02820", "AM"], ["#2A4A7A", "MI"], ["#2E6A4A", "DE"],
      ["#C86A1A", "RO"], ["#5A3A7A", "HO"], ["#2A6A6A", "EN"],
    ];
    townCols.forEach(([col, code], i) => {
      this.townFlags.push(ctex(`vocTown${i}`, 256, 160, (g) => {
        g.fillStyle = col; g.fillRect(0, 0, 256, 160);
        g.fillStyle = "#F2EEE2"; g.font = "800 72px Poppins, sans-serif"; g.textAlign = "center";
        g.fillText(code, 128, 104);
      }));
    });
    // ---- ships ----
    this.mainShip = makeShip(1.4, true); this.mainShip.g.layers.set(NOINK);
    this.flags.push(this.mainShip.flag); this.sails.push(...this.mainShip.sails); this.laut.add(this.mainShip.g);
    for (let i = 0; i < 6; i++) {
      const s = makeShip(0.7, false); this.flags.push(s.flag); this.sails.push(...s.sails);
      this.smallShips.push(s); this.laut.add(s.g);
    }
    for (let i = 0; i < 13; i++) {
      const s = makeShip(0.7, false); this.flags.push(s.flag); this.sails.push(...s.sails);
      this.fleetShips.push(s); this.laut.add(s.g);
    }
    this.farShip = makeShip(0.8, false); this.flags.push(this.farShip.flag); this.sails.push(...this.farShip.sails);
    this.laut.add(this.farShip.g);
    // fort flag waves too
    this.flags.push(this.fort.flag);
  }

  // ---- ENV_MALUKU: island, palms, volcano, spice table, trade table ----
  private buildMaluku() {
    const g = this.maluku;
    const island = new THREE.Mesh(new THREE.CircleGeometry(26, 24), lam("vocIsland", () => ({ color: "#4A6A3A", map: grassHD() })));
    island.rotation.x = -Math.PI / 2; island.position.y = 0.01; island.receiveShadow = true; g.add(island);
    const sand = new THREE.Mesh(new THREE.CircleGeometry(30, 24), lam("vocSand", () => ({ color: "#C8B088" })));
    sand.rotation.x = -Math.PI / 2; sand.position.y = -0.02; g.add(sand);
    // volcano (Gunung Api) in the distance
    const volcano = new THREE.Mesh(new THREE.ConeGeometry(7, 9, 12), lam("vocVolcano", () => ({ color: "#4A3A34" })));
    volcano.position.set(-14, 4.5, -22); volcano.castShadow = true; g.add(volcano);
    const crater = cyl(1.2, 1.8, 0.8, lam("vocCrater", () => ({ color: "#2A201C" })), 10);
    crater.position.set(-14, 9, -22); g.add(crater);
    for (let i = 0; i < 4; i++) {
      const puff = plane(2.2, 1.4, new THREE.MeshBasicMaterial({ map: softDiscTex(), transparent: true, opacity: 0.5, depthWrite: false }));
      puff.position.set(-14, 10 + i * 1.2, -22); puff.layers.set(NOINK); g.add(puff); this.smoke.push(puff);
    }
    // nutmeg palms
    const palmSpots: [number, number, number][] = [[-6, -4, 3.2], [6.5, -5, 3.6], [-8, 2, 2.8], [8, 3, 3.0], [-3, -8, 3.4]];
    palmSpots.forEach(([x, z, h]) => { const p = makePalm(h); p.g.position.set(x, 0, z); g.add(p.g); this.fronds.push(...p.fronds); });
    // falling nutmeg tree (S12 only, posed in update)
    this.fallingTree = makePalm(3.0).g; this.fallingTree.position.set(2.2, 0, -2); g.add(this.fallingTree);
    // spice table (S01, S11): dark wood table + nutmeg, mace, clove piles
    const table = box(2.6, 0.14, 1.2, lam("vocTableWood", () => ({ color: "#4A3220", map: planksHD() })));
    table.position.set(0, 0.85, 0); g.add(table);
    [[-0.9, 0.9], [0.9, 0.9]].forEach(([x, z]) => { const leg = box(0.12, 0.85, 0.12, lam("vocTableLeg", () => ({ color: "#3A2A1A" }))); leg.position.set(x, 0.42, z); g.add(leg); });
    const nutmeg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), lam("vocNutmeg", () => ({ color: "#7A5230" })));
    nutmeg.scale.set(1, 1.3, 1); nutmeg.position.set(-0.7, 1.05, 0); nutmeg.castShadow = true; g.add(nutmeg);
    const mace = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), lam("vocMace", () => ({ color: "#C85028" })));
    mace.scale.set(1.2, 0.7, 1.2); mace.position.set(0, 1.02, 0); mace.castShadow = true; g.add(mace);
    const clove = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), lam("vocClove", () => ({ color: "#3A2A1A" })));
    clove.position.set(0.7, 1.05, 0); clove.castShadow = true; g.add(clove);
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), lam("vocClove", () => ({ color: "#3A2A1A" })));
      c.position.set(0.55 + (i % 3) * 0.16, 1.02, -0.2 + Math.floor(i / 3) * 0.3); g.add(c);
    }
    // VOC flag pole + trade table (S04 ONLY, gated in update).
    // Batch 1b: tiang dan bendera digeser ke kanan (x -1.6 ke -1.2,
    // bendera -1.05 ke -0.65) supaya masuk frame S04; di shot lain
    // bendera ini dulu hanya selipan di pojok atau di luar frame.
    const pole = cyl(0.05, 0.06, 3.6, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
    pole.position.set(-1.2, 1.8, -1.5); g.add(pole); this.flagPole = pole;
    this.vocFlagPole = plane(1.1, 0.68, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    this.vocFlagPole.position.set(-0.65, 3.2, -1.5); this.vocFlagPole.layers.set(NOINK); g.add(this.vocFlagPole);
    this.flags.push(this.vocFlagPole);
    // foreground leaves, world-locked, alternating sides (bottom corners)
    [-2.4, 2.4].forEach((x, i) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), lam(`vocFgLeaf${i}`, () => ({ color: "#1E3A1E" })));
      leaf.scale.set(0.9, 0.5, 0.4); leaf.position.set(x, 0.25, 2.2); g.add(leaf);
    });
    // Batch 1b: karung rempah foreground S11 (lapisan depan, mengisi
    // lapangan hijau kosong di bawah meja). Gated S11 di update.
    const sacks = new THREE.Group();
    [-0.55, 0.55].forEach((x) => {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), lam("vocSack", () => ({ color: "#8A7A5A" })));
      sack.scale.set(1, 0.8, 1); sack.position.set(x, 0.28, 1.4); sack.castShadow = true; sacks.add(sack);
    });
    this.spiceSacks = sacks; g.add(sacks);
  }

  // ---- ENV_LAUT: harbour pier, sea map, cannon (S02) ----
  private buildLaut() {
    const g = this.laut;
    // wooden pier (S05 Banten)
    for (let i = 0; i < 6; i++) {
      const post = cyl(0.09, 0.11, 1.6, lam("vocPierPost", () => ({ color: "#4A3220" })), 8);
      post.position.set(-4 + i * 1.6, 0.4, -2); g.add(post);
    }
    const pier = box(9, 0.16, 1.4, lam("vocPier", () => ({ color: "#6B4A2A", map: planksHD() })));
    pier.position.set(0, 1.1, -2); g.add(pier);
    // pepper sacks on the pier
    for (let i = 0; i < 4; i++) {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), lam("vocSack", () => ({ color: "#8A7A5A" })));
      sack.scale.set(1, 0.8, 1); sack.position.set(-3 + i * 1.1, 1.35, -2); sack.castShadow = true; g.add(sack);
    }
    // sea map plane (S03), flat on the water like a chart
    this.mapPlane = plane(5.2, 3.2, new THREE.MeshLambertMaterial({ map: mapTex() }));
    this.mapPlane.rotation.x = -Math.PI / 2; this.mapPlane.rotation.z = 0.15; this.mapPlane.position.set(0, 0.06, 0);
    this.mapPlane.layers.set(NOINK); g.add(this.mapPlane);
    // gold route line on the map, grows with the shot (scaled in update)
    this.routeLine = plane(3.6, 0.1, new THREE.MeshBasicMaterial({ color: "#C9A227" }));
    this.routeLine.rotation.x = -Math.PI / 2; this.routeLine.rotation.z = 0.15;
    this.routeLine.position.set(0, 0.09, 0); this.routeLine.layers.set(NOINK); g.add(this.routeLine);
    // cannon behind the soldiers (S02 ONLY, gated in update).
    // Batch 1b: meriam ini dulu tidak di-gate dan muncul di tepi kanan
    // S03, S06, S13, S21.
    const cannon = cyl(0.16, 0.2, 1.3, lam("vocCannon", () => ({ color: "#1A1A1A" })), 8);
    cannon.rotation.x = Math.PI / 2 - 0.2; cannon.position.set(2.2, 0.5, -3); g.add(cannon);
    this.lautCannon = cannon;
    // Batch 1b: foreground dermaga S02 (lapisan depan, mengisi setengah
    // bawah yang dulu laut biru kosong). Gated S02 di update.
    const fgPier = new THREE.Group();
    const fgDeck = box(7, 0.3, 1.2, lam("vocFgPier", () => ({ color: "#5A3A1A", map: planksHD() })));
    fgDeck.position.set(0, 0.15, 2.8); fgPier.add(fgDeck);
    this.fgPier = fgPier; g.add(fgPier);
    // Batch 1b: foreground dermaga S05 (lapisan depan pelabuhan Banten).
    // Gated S05 di update.
    const fgPier5 = new THREE.Group();
    const fgDeck5 = box(7, 0.3, 1.0, lam("vocFgPier5", () => ({ color: "#5A3A1A", map: planksHD() })));
    fgDeck5.position.set(0, 0.35, 3.0); fgPier5.add(fgDeck5);
    this.fgPierS05 = fgPier5; g.add(fgPier5);
    // Batch 1b: papan "17x" kecil di ujung Eropa pada peta S03
    // (storyboard: 17x muncul di ujung Eropa). Gated S03 di update.
    this.map17x = plane(0.9, 0.45, new THREE.MeshBasicMaterial({ map: textPlate("voc17xS03", "17x", "#E8C85A", "#241A10", 150), transparent: true }));
    this.map17x.position.set(-1.26, 0.35, -2.7); this.map17x.layers.set(NOINK); g.add(this.map17x);
  }

  // ---- ENV_BENTENG: fort, Batavia town, office desk ----
  private buildBenteng() {
    const g = this.benteng;
    // Batch 1b: tanah halaman benteng (tanah padat). Benteng dulu tidak
    // punya tanah sendiri, jadi lantai di dalam benteng adalah bidang
    // laut biru. Lingkaran ini memberi pijakan meja, peti, dan kota.
    const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 24), lam("vocFortGround", () => ({ color: "#A89878" })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.0; ground.receiveShadow = true; g.add(ground);
    this.fort = makeFort(); g.add(this.fort.g);
    // Batavia town (S10): houses along a river
    const town = new THREE.Group();
    const townSpots: [number, number, string, string][] = [
      [-3.6, -6, "#C8B088", "#8A3A2A"], [-1.8, -7, "#B8A078", "#5A3A2A"], [0, -6.5, "#C8B088", "#8A3A2A"],
      [1.8, -7, "#A89878", "#5A3A2A"], [3.6, -6, "#C8B088", "#8A3A2A"],
    ];
    townSpots.forEach(([x, z, wall, roof]) => { const h = makeHouse(1.6, 1.4, 1.6, wall, roof); h.position.set(x, 0, z); town.add(h); });
    const river = plane(14, 2.2, lam("vocRiver", () => ({ color: "#3A5A6A", map: water() })));
    river.rotation.x = -Math.PI / 2; river.position.set(0, 0.03, -3.5); town.add(river);
    // Batch 1b: tiang bendera VOC di kota (S10; benteng disembunyikan
    // di shot ini, jadi bendera kota yang membawa VOC).
    const townPole = cyl(0.05, 0.06, 3.0, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
    townPole.position.set(2.6, 1.5, -5.5); town.add(townPole);
    const townFlag = plane(0.9, 0.56, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    townFlag.position.set(3.05, 2.7, -5.5); townFlag.layers.set(NOINK); town.add(townFlag);
    this.flags.push(townFlag);
    // Batch 1b: benteng baru kecil di belakang kota (S10, "kota dibangun
    // ulang: benteng baru"). Menara + bendera kecil menjulang di atas
    // atap rumah tengah supaya terbaca dari kamera.
    const newTower = cyl(0.5, 0.6, 2.6, lam("vocFortStone", () => ({ color: "#8A7A64" })), 10);
    newTower.position.set(0, 1.3, -8.5); town.add(newTower);
    const newWall = box(2.4, 1.2, 0.5, lam("vocFortStone", () => ({ color: "#8A7A64" })));
    newWall.position.set(0, 0.6, -8.5); town.add(newWall);
    const newFlag = plane(0.6, 0.38, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    newFlag.position.set(0.35, 2.9, -8.5); newFlag.layers.set(NOINK); town.add(newFlag);
    this.flags.push(newFlag);
    g.add(town);
    // BATAVIA sign (S10), put up mid-shot
    this.bataviaSign = plane(2.2, 0.6, new THREE.MeshLambertMaterial({ map: textPlate("vocBatavia", "BATAVIA", "#F2EEE2", "#4A3220", 110) }));
    this.bataviaSign.position.set(0, 2.2, -5.5); this.bataviaSign.layers.set(NOINK); g.add(this.bataviaSign);
    // office desk (S08 treaty table + S18 office desk, gated in update):
    // dark desk + a real 3D document stack. Batch 1b: dokumen dulu
    // bidang datar yang dilihat nyaris dari samping (tidak kelihatan)
    // dan meja ini bocor ke S09 sebagai garis putih terang; sekarang
    // mejanya hanya muncul di S08 dan S18.
    const deskGroup = new THREE.Group();
    const desk = box(2.4, 0.14, 1.2, lam("vocDesk", () => ({ color: "#2E2418", map: planksHD() })));
    desk.position.set(0, 0.8, 0); deskGroup.add(desk);
    for (let i = 0; i < 3; i++) {
      const doc = box(0.7, 0.05, 0.9, lam("vocDoc", () => ({ color: "#E8DCC0" })));
      doc.position.set(-0.5 + i * 0.5, 0.9 + i * 0.05, (i - 1) * 0.08);
      doc.rotation.y = (i - 1) * 0.12; deskGroup.add(doc);
    }
    this.deskGroup = deskGroup; g.add(deskGroup);
    // Batch 1b: tiang bendera meja S18 (bendera VOC/Belanda bertukar
    // saat stampPhase 0.5). Tiang benteng terlalu tinggi untuk frame
    // close-up S18, jadi bendera di sini yang terlihat. Gated S18
    // di update (tiang + kedua bendera).
    const deskPole = cyl(0.04, 0.05, 2.4, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
    deskPole.position.set(0.6, 1.2, -0.8); g.add(deskPole); this.deskPole = deskPole;
    this.deskFlagVoc = plane(0.6, 0.38, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    this.deskFlagVoc.position.set(0.85, 2.1, -0.8); this.deskFlagVoc.layers.set(NOINK); g.add(this.deskFlagVoc);
    this.deskFlagDutch = plane(0.6, 0.38, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    this.deskFlagDutch.position.set(0.85, 2.1, -0.8); this.deskFlagDutch.layers.set(NOINK); g.add(this.deskFlagDutch);
    this.flags.push(this.deskFlagVoc, this.deskFlagDutch);
    // Dutch flag on the Batavia pole (S18 swap, posed in update)
    this.dutchFlag = plane(1.0, 0.62, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    this.dutchFlag.position.set(0.55, 4.5, 0); this.dutchFlag.layers.set(NOINK); g.add(this.dutchFlag);
    this.flags.push(this.dutchFlag);
  }

  // ---- ENV_BANDA: volcano island, empty village, overturned boat ----
  private buildBanda() {
    const g = this.banda;
    const island = new THREE.Mesh(new THREE.CircleGeometry(24, 24), lam("vocBandaIsland", () => ({ color: "#3A5A3A", map: grassHD() })));
    island.rotation.x = -Math.PI / 2; island.position.y = 0.01; island.receiveShadow = true; g.add(island);
    const volcano = new THREE.Mesh(new THREE.ConeGeometry(8, 11, 12), lam("vocVolcano", () => ({ color: "#4A3A34" })));
    volcano.position.set(-6, 5.5, -20); volcano.castShadow = true; g.add(volcano);
    for (let i = 0; i < 4; i++) {
      const puff = plane(2.6, 1.6, new THREE.MeshBasicMaterial({ map: softDiscTex(), transparent: true, opacity: 0.55, depthWrite: false }));
      puff.position.set(-6, 12 + i * 1.4, -20); puff.layers.set(NOINK); g.add(puff); this.smoke.push(puff);
    }
    // empty village (S14): leaf-roofed houses, doors open, no people.
    // Batch 1b: posisi dirapatkan ke tengah supaya masuk frustum S14
    // (dulu x -4..4 di z -4.5..1.8, sebagian besar di luar frame);
    // dua rumah mengapit penghitung di z -1.8, tiga di baris belakang.
    const villageSpots: [number, number][] = [[-2, -4.2], [0, -4.2], [2, -4.2], [-1.3, -1.8], [1.3, -1.8]];
    villageSpots.forEach(([x, z]) => { const h = makeHouse(1.5, 1.2, 1.5, "#8A7A5A", "#5A6A3A"); h.position.set(x, 0, z); g.add(h); });
    // overturned boat on the beach. Batch 1b: dari (3.5, 0.15, 4.5)
    // (di belakang kamera S14) ke (1.6, 0.15, -2.5) supaya terbaca.
    const boat = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), lam("vocBoat", () => ({ color: "#6B4A2A" })));
    boat.scale.set(1.1, 0.28, 0.42); boat.position.set(1.6, 0.15, -2.5); boat.rotation.z = 0.2; boat.castShadow = true; g.add(boat);
    // lone nutmeg tree. Batch 1b: dari (-1, 0, 2.5) (foreground, di
    // luar frustum sempit) ke (-2.6, 0, -3.2) di tengah desa kosong.
    const palm = makePalm(3.4); palm.g.position.set(-2.6, 0, -3.2); g.add(palm.g); this.fronds.push(...palm.fronds);
    // foreground sand, world-locked
    [-2.4, 2.4].forEach((x, i) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), lam(`vocFgBanda${i}`, () => ({ color: "#2A3A24" })));
      leaf.scale.set(0.9, 0.5, 0.4); leaf.position.set(x, 0.25, 2.2); g.add(leaf);
    });
  }

  // ---- props: one group, children gated per shot in update() ----
  private buildProps() {
    const g = this.props;
    // S01 giant gold 17x
    this.big17x = plane(2.4, 1.2, new THREE.MeshBasicMaterial({ map: textPlate("voc17x", "17x", "#E8C85A", "#241A10", 170), transparent: true }));
    this.big17x.position.set(0, 1.6, 0.3); this.big17x.layers.set(NOINK); g.add(this.big17x);
    // S02 text planes: DAGANG? (struck through) and MENJAJAH? (fades in).
    // Batch 1b: plane dikecilkan (2.2 ke 1.9, 2.4 ke 2.0) supaya muat
    // dalam lebar terlihat di z 5.3/fov 50 (sekitar 2.78); font juga
    // di-auto-fit di textPlate.
    this.dagangPlane = plane(1.9, 0.48, new THREE.MeshBasicMaterial({ map: textPlate("vocDagang", "DAGANG?", "#F2EEE2", "#3A1A1A", 110), transparent: true }));
    this.dagangPlane.position.set(0, 2.0, 0.3); this.dagangPlane.layers.set(NOINK); g.add(this.dagangPlane);
    this.menjajahPlane = plane(2.0, 0.52, new THREE.MeshBasicMaterial({ map: textPlate("vocMenjajah", "MENJAJAH?", "#E86A5A", "#241010", 100), transparent: true }));
    this.menjajahPlane.position.set(0, 2.0, 0.3); this.menjajahPlane.layers.set(NOINK); g.add(this.menjajahPlane);
    // S05 big 1596 (set visible per shot in update; texture shared via textPlate)
    // S07 wax seal 21 TAHUN. Batch 1b: dari (1.6, 1.4) ukuran 1.1
    // (di luar frustum, tidak kelihatan) ke (0.8, 1.4) ukuran 0.8.
    this.seal = plane(0.8, 0.8, new THREE.MeshBasicMaterial({ map: sealTex(), transparent: true }));
    this.seal.position.set(0.8, 1.4, 0); this.seal.layers.set(NOINK); g.add(this.seal);
    // S09 coin pile: gold cylinders + one big coin face.
    // Batch 1b: koin hero dikecilkan 0.7 ke 0.45 dan digeser ke kiri
    // bawah (-0.25, 0.15) supaya wajah dan tangan pejabat kelihatan;
    // meja koin ditambahkan (tumpukan dulu melayang karena meja S18
    // yang bocor ke shot ini sudah di-gate keluar).
    const coinPile = new THREE.Group();
    const coinTable = box(1.6, 0.12, 1.0, lam("vocCoinTable", () => ({ color: "#4A3220", map: planksHD() })));
    coinTable.position.set(0, -0.08, 0); coinPile.add(coinTable);
    [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].forEach(([x, z]) => {
      const leg = box(0.1, 0.85, 0.1, lam("vocCoinTableLeg", () => ({ color: "#3A2A1A" })));
      leg.position.set(x, -0.5, z); coinPile.add(leg);
    });
    for (let i = 0; i < 8; i++) {
      const c = cyl(0.16, 0.16, 0.05, lam("vocCoinGold", () => ({ color: "#C9A227" })), 12);
      c.position.set((i % 3) * 0.3 - 0.3, 0.03 + Math.floor(i / 3) * 0.05, (Math.floor(i / 3) % 2) * 0.3 - 0.15);
      coinPile.add(c);
    }
    const bigCoin = plane(0.45, 0.45, new THREE.MeshBasicMaterial({ map: coinTex(), transparent: true }));
    bigCoin.position.set(-0.25, 0.15, 0.25); bigCoin.layers.set(NOINK); coinPile.add(bigCoin);
    coinPile.position.set(0, 0.9, 0); this.coinPile = coinPile; g.add(coinPile);
    // S12 chest + padlock + chains
    const chest = new THREE.Group();
    const chestBody = box(1.2, 0.6, 0.7, lam("vocChest", () => ({ color: "#5A3A1A", map: planksHD() })));
    chestBody.position.y = 0.3; chest.add(chestBody);
    this.chestLid = box(1.2, 0.16, 0.7, lam("vocChestLid", () => ({ color: "#6B4A2A", map: planksHD() })));
    this.chestLid.position.set(0, 0.66, -0.28); chest.add(this.chestLid);
    // Batch 1b: gembok sungguhan (badan + lengkung torus), bukan plakat
    // hitam berisi koin VOC yang terbaca seperti plakat. Koin di gembok
    // dihapus; kunci emas ada di tangan pejabat (people.ts).
    const lock = box(0.24, 0.3, 0.1, lam("vocPadlock", () => ({ color: "#2A2A2A" })));
    lock.position.set(0, 0.55, 0.38); chest.add(lock);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 12, Math.PI), lam("vocShackle", () => ({ color: "#8A8A8A" })));
    shackle.position.set(0, 0.7, 0.38); chest.add(shackle);
    // Batch 1b: peti maju ke z 0.5 supaya tangan + kunci emas pejabat
    // (di belakang peti) terbaca di atas peti, dan gembok naik dari
    // zona subtitle.
    chest.position.set(0, 0, 0.5); this.chest = chest; g.add(chest);
    // S13 big 1621
    this.year1621 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("voc1621", "1621", "#F2EEE2", "#2A3444", 150), transparent: true }));
    this.year1621.position.set(0, 2.4, -2); this.year1621.layers.set(NOINK); g.add(this.year1621);
    // S14 population counter (canvas redrawn in update when the value changes).
    // Batch 1b: dari 2.0x1.0 di y 1.6 (menutupi frame dan desa) ke 1.6x0.8
    // di y 1.9 supaya desa kosong di sekelilingnya terbaca.
    this.counterCv = document.createElement("canvas"); this.counterCv.width = 512; this.counterCv.height = 256;
    this.counterTex = new THREE.CanvasTexture(this.counterCv); this.counterTex.colorSpace = THREE.SRGBColorSpace;
    this.counterPlane = plane(1.6, 0.8, new THREE.MeshBasicMaterial({ map: this.counterTex, transparent: true }));
    this.counterPlane.position.set(0, 1.9, 0); this.counterPlane.layers.set(NOINK); g.add(this.counterPlane);
    // S15 three panels: scales / padlock / sealed map (wiped in update).
    // Batch 1b: dari lebar 2.2 (panelMap 2.6) ke 1.5 (panelMap 1.7)
    // supaya teks muat dalam lebar terlihat di z 3.5/fov 48 (sekitar 1.75).
    this.panelScales = plane(1.5, 0.95, new THREE.MeshBasicMaterial({ map: textPlate("vocPanelScales", "DAGANG", "#C9A227", "#2A2418", 110), transparent: true }));
    this.panelScales.position.set(0, 1.1, 0); this.panelScales.layers.set(NOINK); g.add(this.panelScales);
    this.panelLock = plane(1.5, 0.95, new THREE.MeshBasicMaterial({ map: textPlate("vocPanelLock", "MONOPOLI", "#E8E8E8", "#3A1A1A", 100), transparent: true }));
    this.panelLock.position.set(0, 1.1, 0); this.panelLock.layers.set(NOINK); g.add(this.panelLock);
    this.panelMap = plane(1.7, 1.06, new THREE.MeshLambertMaterial({ map: mapTex() }));
    this.panelMap.position.set(0, 1.1, 0); this.panelMap.layers.set(NOINK); g.add(this.panelMap);
    // S16 Nusantara map + small VOC forts (posed in update, muncul satu
    // per satu). Batch 1b: peta ini tidak ada di batch 1, padahal
    // storyboard S16 minta peta Nusantara dengan benteng kecil di bawah
    // benteng. Peta terhampar di depan benteng (z 2.4).
    this.nusantaraMap = plane(2.2, 1.35, new THREE.MeshLambertMaterial({ map: mapTex() }));
    this.nusantaraMap.rotation.x = -Math.PI / 2; this.nusantaraMap.rotation.z = 0.1;
    this.nusantaraMap.position.set(0, 0.12, 2.4); this.nusantaraMap.layers.set(NOINK); g.add(this.nusantaraMap);
    [[-0.7, 2.0], [-0.2, 2.8], [0.4, 2.2], [0.8, 2.9]].forEach(([x, z]) => {
      const mk = box(0.16, 0.22, 0.16, lam("vocMiniFort", () => ({ color: "#2A2A2A" })));
      mk.position.set(x, 0.23, z); mk.layers.set(NOINK); this.fortMarkers.push(mk); g.add(mk);
    });
    // S16 cannon smoke puff (posed in update)
    this.cannonPuff = plane(1.6, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), transparent: true, opacity: 0, depthWrite: false }));
    this.cannonPuff.position.set(0, 2.4, -3); this.cannonPuff.layers.set(NOINK); g.add(this.cannonPuff);
    // S17 timeline + 1799. Batch 1b: dari 5.0x1.25 di y 1.0 ke 3.6x0.9
    // di y 0.7 supaya "1602" dan "1799" di kedua ujung masuk frame.
    const timeline = plane(3.6, 0.9, new THREE.MeshBasicMaterial({ map: timelineTex(), transparent: true }));
    timeline.position.set(0, 0.7, 0); timeline.layers.set(NOINK); this.timelinePlane = timeline; g.add(timeline);
    // S18 stamp (presses down in update; posisi diatur di update S18
    // supaya menempel di tangan pejabat, bukan di tengah meja).
    this.stamp = plane(0.9, 0.5, new THREE.MeshBasicMaterial({ map: textPlate("vocStamp1800", "1800", "#F2EEE2", "#A02820", 130), transparent: true }));
    this.stamp.position.set(-0.02, 1.18, 0.3); this.stamp.rotation.x = -0.4; this.stamp.layers.set(NOINK); g.add(this.stamp);
    // S19 question card. Batch 1b: dari 3.4x2.1 ke 2.0x1.25 supaya
    // "DAGANG / MENJAJAH?" muat penuh dalam lebar terlihat di z 5.0.
    const qcard = plane(2.0, 1.25, new THREE.MeshBasicMaterial({ map: questionTex() }));
    qcard.position.set(0, 1.1, 0); qcard.layers.set(NOINK); this.qcard = qcard; g.add(qcard);
    // S05 1596 plate (reused textPlate, own mesh so it can gate alone).
    // Batch 1b: dari (2.2, 2.4) ukuran 1.8 (terpotong jadi "159" di
    // tepi kanan) ke (0.8, 2.4) ukuran 1.5.
    const y1596 = plane(1.5, 0.75, new THREE.MeshBasicMaterial({ map: textPlate("voc1596", "1596", "#F2EEE2", "#2A3444", 150), transparent: true }));
    y1596.position.set(0.8, 2.4, -2); y1596.layers.set(NOINK); y1596.name = "y1596"; g.add(y1596);
    // S11 spice labels. Batch 1b: dari 0.7 lebar di x -0.7/0/0.7
    // (terpotong jadi "LA" dan "CENG") ke 0.55 lebar di x -0.6/0/0.6.
    const labels: [string, number][] = [["PALA", -0.6], ["FULI", 0], ["CENGKIH", 0.6]];
    labels.forEach(([txt, x]) => {
      const l = plane(0.55, 0.24, new THREE.MeshBasicMaterial({ map: textPlate(`vocLabel${txt}`, txt, "#F2EEE2", "#241A10", 90), transparent: true }));
      l.position.set(x, 1.55, 0.2); l.layers.set(NOINK); l.name = `label${txt}`; g.add(l);
    });
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** sun direction frozen per shot: the average camera forward over the
   *  shot, rotated by the phase azimuth/elevation from lights.ts. */
  private shotSun(id: number, s: { a: number; b: number }, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  /** Sun-disc direction, computed from the shot's MID camera so the disc
   *  sits at screen (76%, 13%): ndc (0.52, 0.74). Cached per shot. */
  private discDirFor(id: number, s: { a: number; b: number }) {
    let v = this.discCache.get(id);
    if (v) return v;
    const mid = Math.round((s.a + s.b) / 2);
    const mc = camAt(id, mid);
    const pos = new THREE.Vector3(mc.pos[0], mc.pos[1], mc.pos[2]);
    const look = new THREE.Vector3(mc.look[0], mc.look[1], mc.look[2]);
    const fwd = look.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const th = Math.tan(THREE.MathUtils.degToRad(mc.fov / 2));
    v = fwd.clone().addScaledVector(right, 0.52 * th * (1080 / 1920)).addScaledVector(up, 0.74 * th).normalize();
    this.discCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    const u = (f - s.a) / (s.b - s.a);
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...focusAt(id, f)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground);
    this.sun.color.set(L.sunCol);
    this.hemi.intensity = L.hemiI * (1 + 0.18 * Math.sin(t * 0.7 + 1.0));
    this.sun.intensity = L.sunI * (1 + 0.15 * Math.sin(t * 0.9));
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = L.fillI;
    this.fill.color.set(L.fillCol);
    this.fill.position.copy(cam.position);
    this.fill.target.position.copy(focus);
    const rimI: Record<Phase, number> = { dawn: 0.9, day: 0.7, dusk: 1.1, grey: 0.5 };
    const rimCol: Record<Phase, string> = { dawn: "#ffd8b0", day: "#fff0d8", dusk: "#ff9040", grey: "#b8c0d0" };
    this.rim.intensity = rimI[phase];
    this.rim.color.set(rimCol[phase]);
    const camFwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    this.rim.position.copy(focus).addScaledVector(camFwd, -120).add(V(0, 40, 0));
    this.rim.target.position.copy(focus);
    // TONE shimmer (the real visible light motion: twoTone reads these uniforms, not light intensity).
    const shim = 1 + 0.15 * Math.sin(t * 0.9);
    TONE.uLitCol.value.set(...L.lit).multiplyScalar(shim);
    TONE.uShadeCol.value.set(...L.shade).multiplyScalar(shim);
    TONE.uShadeLift.value.set(...L.lift).multiplyScalar(shim);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce).multiplyScalar(shim); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc, clouds ----
    this.skyMat.map = this.skyTex[phase];
    this.sky.position.copy(cam.position);
    scene.fog = this.fog; this.fog.color.set(L.fog); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    const discVisible = phase === "dawn" || phase === "day" || phase === "dusk";
    this.sunDisc.visible = discVisible;
    if (discVisible) {
      const dir = this.discDirFor(id, s);
      this.sunDisc.position.copy(cam.position).addScaledVector(dir, 300);
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(L.sunDisc);
    }
    this.clouds.forEach((m, i) => {
      const b = this.cloudBase[i];
      const x = ((b.x + t * b.sp * 8 + 40) % 80) - 40;
      m.position.set(x, b.y, b.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][0];
    });
    // ---- sea scroll (waves roll from the first second) ----
    this.seaTex.offset.x = (t * 0.008) % 1; this.seaTex.offset.y = (t * 0.005) % 1;
    // ---- flags wave, sails billow, palms sway, smoke rises ----
    const pulse = beatPulse(t);
    this.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 2.2 + i * 1.3) * 0.22; });
    this.sails.forEach((sa, i) => { const k = 1 + 0.06 * Math.sin(t * 1.8 + i); sa.scale.set(k, 1, 1); });
    this.fronds.forEach((fr, i) => { fr.rotation.z = -0.4 + Math.sin(t * 1.1 + i * 0.9) * 0.05; });
    this.smoke.forEach((pu, i) => {
      const cyc = ((t * 0.12 + i * 0.25) % 1);
      const k = 0.8 + cyc * 0.7;
      pu.scale.set(k, k, 1);
      (pu.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - cyc * 0.7);
      pu.position.x += Math.sin(t * 0.5 + i) * 0.001;
    });
    // ---- environment gating ----
    this.maluku.visible = id === 1 || id === 4 || id === 11 || id === 12 || id === 20;
    this.laut.visible = id === 2 || id === 3 || id === 5 || id === 6 || id === 7 || id === 10 || id === 13 || id === 21;
    this.benteng.visible = id === 8 || id === 9 || id === 10 || id === 16 || id === 18;
    this.banda.visible = id === 13 || id === 14;
    this.props.visible = true;
    // Batch 1b: dinding selatan benteng disembunyikan di S08/S10/S16.
    // Kamera batch 1 menempel 0.2-1.2 unit di depan dinding ini, jadi
    // frame penuh permukaan cokelat datar (S08 skor 8, S10 25, S16 20).
    // Dinding utara, menara, gerbang, dan bendera tetap terlihat.
    this.fort.southWall.visible = !(id === 8 || id === 10 || id === 16);
    // Batch 1b: seluruh benteng disembunyikan di S10 (dinding utaranya
    // menutupi badan rumah kota; yang tampil kota + benteng baru kecil).
    this.fort.g.visible = id !== 10;
    // Batch 1b: tiang + bendera VOC Maluku hanya di S04 (di shot lain
    // hanya selipan di pojok). Meriam ENV_LAUT hanya di S02.
    this.flagPole.visible = id === 4; this.vocFlagPole.visible = id === 4;
    this.lautCannon.visible = id === 2;
    // Batch 1b: foreground dermaga S02/S05, papan 17x di peta S03,
    // karung rempah foreground S11, meja + tiang bendera meja S18.
    this.fgPier.visible = id === 2; this.fgPierS05.visible = id === 5;
    this.map17x.visible = id === 3; this.spiceSacks.visible = id === 11;
    this.deskGroup.visible = id === 8 || id === 18;
    this.deskPole.visible = id === 18;
    this.deskFlagVoc.visible = id === 18 && stampPhase(f) <= 0.5;
    this.deskFlagDutch.visible = id === 18 && stampPhase(f) > 0.5;
    // Batch 1b: peta Nusantara + benteng kecil hanya di S16.
    this.nusantaraMap.visible = id === 16;
    this.fortMarkers.forEach((mk, i) => { mk.visible = id === 16 && u > 0.1 + i * 0.2; });
    // ---- ships per shot ----
    const bob = (i: number) => Math.sin(t * 1.4 + i * 1.7) * 0.05;
    const setFlag = (sh: Ship, tex: THREE.Texture) => {
      const m = sh.flag.material as THREE.MeshLambertMaterial;
      if (m.map !== tex) { m.map = tex; m.needsUpdate = true; }
    };
    this.mainShip.g.visible = false; this.smallShips.forEach((sh) => { sh.g.visible = false; });
    this.fleetShips.forEach((sh) => { sh.g.visible = false; }); this.farShip.g.visible = false;
    if (id === 3) {
      // Batch 1b: kapal dikecilkan (skala grup 0.55) dan maju ke z 0.5,
      // peta di z -2: kapal tidak lagi menutupi peta, keduanya terbaca.
      this.mainShip.g.visible = true;
      this.mainShip.g.position.set(-2.5 + 4 * glide(u), bob(0), 0.5);
      this.mainShip.g.rotation.z = Math.sin(t * 1.2) * 0.02;
      this.mainShip.g.scale.setScalar(0.55);
    } else if (id === 5) {
      // Batch 1b: empat kapal dirapatkan (x -1.8..1.9, z berjenjang)
      // dan diperbesar (skala 1.3) supaya terbaca sebagai kapal layar,
      // bukan peti; bendera VOC (kapal Belanda yang datang).
      this.smallShips.slice(0, 4).forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1.3); setFlag(sh, flagTex());
        const xs = [-1.8, -0.5, 0.8, 1.9], zs = [-1.0, -1.6, -2.2, -2.8];
        sh.g.position.set(xs[i], bob(i), zs[i]);
      });
    } else if (id === 6) {
      // Batch 1b: enam kapal dirapatkan ke x -2.6..2.6 (dulu -5..5,
      // sebagian besar di luar frustum) dan diperbesar (skala 1.3);
      // tiap kapal berbendera kotanya sendiri, bukan semua VOC.
      this.smallShips.forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1.3); setFlag(sh, this.townFlags[i]);
        sh.g.position.set(-2.6 + i * 1.04 + glide(u) * 0.8, bob(i), -1 - (i % 2));
      });
    } else if (id === 7) {
      // Batch 1b: kapal besar dikecilkan (skala grup 0.8, dulu 1.15)
      // supaya bentuk kapal + layar + bendera terbaca penuh, bukan
      // hanya tiang dan lambung raksasa.
      this.mainShip.g.visible = true;
      this.mainShip.g.position.set(0, bob(0), 0); this.mainShip.g.scale.setScalar(0.8);
    } else if (id === 10) {
      this.mainShip.g.visible = true; this.mainShip.g.position.set(-2, bob(0), -1);
      this.smallShips.slice(0, 2).forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1); setFlag(sh, flagTex());
        sh.g.position.set(1.1 + i * 1.1, bob(i + 2), -2);
      });
    } else if (id === 13) {
      // Batch 1b: armada dipindah ke x -3.2..3.2 (dulu -14..-2.6,
      // sebagian besar di luar frustum kiri) supaya 13 kapal terbaca
      // mendekati Banda; baris z -6/-8/-10 memberi kedalaman.
      this.fleetShips.forEach((sh, i) => {
        sh.g.visible = true;
        sh.g.position.set(-3.2 + (i % 5) * 1.6 + (glide(u) - 0.5) * 4, bob(i), -6 - Math.floor(i / 5) * 2);
      });
    } else if (id === 17) {
      // Batch 1b: kapal maju ke z 2.0 (dulu z 0, sama dengan pita garis
      // waktu, jadi tersembunyi di balik pita). Kapal kini di depan
      // pita dan terbaca saat berlayar lalu tenggelam.
      this.mainShip.g.visible = true;
      const sink = Math.max(0, u - 0.7) / 0.3;
      this.mainShip.g.position.set(-6 + 12 * u, bob(0) - sink * 1.2, 2.0);
      this.mainShip.g.rotation.z = sink * 0.5;
    } else if (id === 21) {
      this.farShip.g.visible = true; this.farShip.g.position.set(-2, bob(0), -8);
    }
    if (id !== 7 && id !== 3) this.mainShip.g.scale.setScalar(1);
    if (id !== 17) this.mainShip.g.rotation.z = 0;
    // ---- per-shot props ----
    this.mapPlane.visible = id === 3;
    this.routeLine.visible = id === 3;
    if (id === 3) {
      // Batch 1b: peta mundur ke z -2 dan dikecilkan 0.75 supaya muat
      // penuh; garis rute ikut peta (skala dan posisi z sama).
      this.mapPlane.position.set(0, 0.06, -2); this.mapPlane.scale.set(0.75, 0.75, 1);
      this.routeLine.scale.x = 0.75 * Math.max(0.02, glide(u));
      this.routeLine.position.set(-1.35 + 1.35 * glide(u), 0.09, -2);
    }
    this.big17x.visible = id === 1;
    if (id === 1) {
      // Batch 1b: skala dasar 0.55 (dulu 1.0): plane 2.4 lebar jadi
      // 1.32 dan muat dalam lebar terlihat di z 4.2/fov 44 (sekitar 1.77).
      const k = 0.55 * (1 + 0.05 * pulse + 0.06 * Math.exp(-(((u - 0.3) * 6) ** 2))); this.big17x.scale.set(k, k, 1);
    }
    this.dagangPlane.visible = id === 2;
    this.menjajahPlane.visible = id === 2;
    if (id === 2) (this.menjajahPlane.material as THREE.MeshBasicMaterial).opacity = smooth((u - 0.5) * 2);
    this.seal.visible = id === 7;
    if (id === 7) {
      const k = 0.6 + 0.4 * sealPhase(f);
      this.seal.scale.set(k, k, 1);
      (this.seal.material as THREE.MeshBasicMaterial).opacity = sealPhase(f);
    }
    this.counterPlane.visible = id === 14;
    if (id === 14) {
      const value = Math.round(15000 - 14000 * counterPhase(f));
      if (value !== this.lastCounter) {
        this.lastCounter = value;
        const g2 = this.counterCv.getContext("2d")!;
        g2.fillStyle = "#241A10"; g2.fillRect(0, 0, 512, 256);
        g2.fillStyle = "#E8C85A"; g2.font = "800 130px Poppins, sans-serif"; g2.textAlign = "center";
        g2.fillText(value.toLocaleString("id-ID"), 256, 165);
        this.counterTex.needsUpdate = true;
      }
    }
    this.chestLid.visible = id === 12;
    if (id === 12) {
      this.chestLid.rotation.x = -Math.max(0, 1 - u * 2) * 1.1;
      // Batch 1b: pohon tumbang dari (2.2, 0, -2) ke (1.0, 0, -1.2)
      // supaya masuk frustum S12 dan terbaca saat roboh.
      this.fallingTree.position.set(1.0, 0, -1.2);
      this.fallingTree.rotation.z = u * 1.2;
      this.fallingTree.visible = true;
    } else {
      this.fallingTree.visible = false;
      this.chestLid.rotation.x = 0;
    }
    this.year1621.visible = id === 13;
    this.bataviaSign.visible = id === 10;
    // Batch 1b: scale-in dimajukan dari u 0.5 ke u 0.3 (dulu skala 0
    // tepat di mid f1021, papan tidak kelihatan di still).
    if (id === 10) { const k = smooth((u - 0.3) * 3); this.bataviaSign.scale.set(k, k, 1); }
    this.panelScales.visible = id === 15 && u < 1 / 3;
    this.panelLock.visible = id === 15 && u >= 1 / 3 && u < 2 / 3;
    this.panelMap.visible = id === 15 && u >= 2 / 3;
    this.cannonPuff.visible = id === 16;
    if (id === 16) {
      const cp = cannonPhase(f);
      const k = 0.5 + cp * 1.2;
      this.cannonPuff.scale.set(k, k * 0.7, 1);
      (this.cannonPuff.material as THREE.MeshBasicMaterial).opacity = cp > 0 ? (1 - cp) * 0.8 : 0;
      this.cannonPuff.position.x = Math.sin(t * 0.8) * 0.3;
    }
    this.stamp.visible = id === 18;
    // Batch 1b: stempel menempel di tangan pejabat (pose stamp, tangan
    // di dunia sekitar (-0.02, 0.81, -0.4)) dan menekan ke tumpukan
    // dokumen (puncak tumpukan y 1.005); dulu stempel melayang di
    // tengah meja tanpa tangan.
    if (id === 18) this.stamp.position.set(-0.02, 1.18 - stampPhase(f) * 0.15, 0.3);
    this.dutchFlag.visible = id === 18 && stampPhase(f) > 0.5;
    this.fort.flag.visible = id !== 18 || stampPhase(f) <= 0.5;
    // named prop meshes (1596 plate, spice labels): gate by name
    this.props.children.forEach((ch) => {
      if (ch.name === "y1596") ch.visible = id === 5;
      if (ch.name.startsWith("label")) ch.visible = id === 11;
    });
    // prop groups gated per shot (each lives at the origin; only its shot shows it)
    this.coinPile.visible = id === 9;
    this.chest.visible = id === 12;
    this.timelinePlane.visible = id === 17;
    this.qcard.visible = id === 19;
    // ---- cast: people + effects, frustum-culled, pool-flushed ----
    const st = stage(id, f, { pos: cam.position, right: new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion) });
    this.m4.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m4);
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
