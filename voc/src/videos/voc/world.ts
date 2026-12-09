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
//
// Round 1c (ASSETS FIRST, wowo 2026-12-09 11:20 WIB): the environment
// assets live in assets.ts (fluyt ship, nutmeg tree, village house,
// volumetric cloud, volcano with rising smoke, spice piles, grass tufts,
// birds, distant islands, sun halo, S15 panel images, trade table, coin
// stacks, capsized boat). This file only places them per shot. The old
// makeShip (box hull, flat square sail), makePalm (botanically wrong
// "nutmeg palms") and makeHouse (clone boxes) are deleted; the assets
// replace them. Occluder fixes in this round are proven by geometry
// traces in SCORES.md, never claimed from code intent.
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex, water, grassHD, planksHD, cobbleHD, rep, CLOUD_DAY, CLOUD_GOLD, docTex } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Dust } from "./dust";
import { FPS, SHOTS, camAt, focusAt, sealPhase, counterPhase, cannonPhase, stampPhase, glide, smooth } from "./story";
import {
  makeFluytShip,
  makeNutmegTree,
  makeVillageHouse,
  makeCloud3D,
  makeVolcano,
  makeSpicePile,
  makeGrassTuft,
  makeBirds,
  makeDistantIsland,
  makeSunHalo,
  panelScalesTex,
  panelLockTex,
  panelMapTex,
  makeTradeTable,
  makeCoinStacks,
  makeCapsizedBoat,
  makeSack,
  makeDockStage,
  makeEasel,
  makeScale3D,
  makeCannon3D,
  makeChest3D,
  type Asset,
} from "./assets";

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
  g.fillStyle = "#E86A20"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#F2EEE2"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#2A4A7A"; g.fillRect(0, 106, 256, 54);
  g.fillStyle = "#1A2433"; g.font = "800 56px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("VOC", 128, 92);
});
// Dutch tricolour (red-white-blue, no monogram) for the S18 flag swap.
const dutchFlagTex = () => ctex("dutchFlag", 256, 160, (g) => {
  g.fillStyle = "#A03028"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#F2EEE2"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#2A4A7A"; g.fillRect(0, 106, 256, 54);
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
// Question card (S19): dark blue, DAGANG gold left, MENJAJAH? dark red right, big ? centre.
// Batch 1b: ikon timbangan (kiri bawah, emas) dan meriam (kanan bawah, merah)
// digambar di kartu, sesuai storyboard (DAGANG = timbangan, MENJAJAH? = meriam).
// Round 1c: "DAGANG" dan "MENJAJAH?" dulu menempel tanpa spasi dan "?"
// terpotong di tepi kanan (font 96 px terlalu besar, MENJAJAH? meluber
// ke x 1040 pada kanvas 1024). Font dikecilkan ke 72 px dan kedua kata
// dipusatkan di x 250 / 774 dengan jarak 201 px. Meriam digambar ulang
// sebagai meriam sungguhan (laras miring + kereta + roda berjari-jari),
// bukan balok merah dengan dua lingkaran (dulu terbaca seperti gerobak).
const questionTex = () => ctex("vocQuestion", 1024, 640, (g) => {
  g.fillStyle = "#1E2A44"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 30; i++) { g.fillRect((i * 131) % 1024, (i * 97) % 640, 40, 24); }
  g.textAlign = "center";
  g.fillStyle = "#C9A227"; g.font = "800 72px Poppins, sans-serif"; g.fillText("DAGANG", 250, 290);
  g.fillStyle = "#A02820"; g.fillText("MENJAJAH?", 774, 290);
  g.fillStyle = "#F2EEE2"; g.font = "800 200px Poppins, sans-serif"; g.fillText("?", 512, 500);
  // timbangan: tiang + balok + dua piringan, emas
  g.strokeStyle = "#C9A227"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(150, 400); g.lineTo(150, 540); g.moveTo(80, 420); g.lineTo(220, 420); g.stroke();
  g.beginPath(); g.moveTo(80, 420); g.lineTo(60, 480); g.moveTo(80, 420); g.lineTo(100, 480); g.stroke();
  g.beginPath(); g.moveTo(220, 420); g.lineTo(200, 480); g.moveTo(220, 420); g.lineTo(240, 480); g.stroke();
  g.fillStyle = "#C9A227";
  g.beginPath(); g.arc(80, 490, 26, 0, Math.PI); g.fill();
  g.beginPath(); g.arc(220, 490, 26, 0, Math.PI); g.fill();
  // meriam: laras miring + kereta + dua roda berjari-jari, merah gelap
  g.save(); g.translate(870, 460); g.rotate(-0.35);
  g.fillStyle = "#A02820"; g.fillRect(-70, -14, 140, 28); // barrel
  g.fillStyle = "#7A1A14"; g.fillRect(60, -18, 18, 36); // muzzle ring
  g.restore();
  g.fillStyle = "#5A1A14";
  g.beginPath(); g.moveTo(800, 480); g.lineTo(940, 480); g.lineTo(920, 520); g.lineTo(820, 520); g.closePath(); g.fill(); // carriage
  for (const wx of [830, 910]) {
    g.fillStyle = "#A02820"; g.beginPath(); g.arc(wx, 520, 26, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#F2E8CE"; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      g.beginPath(); g.moveTo(wx, 520); g.lineTo(wx + Math.cos(a) * 22, 520 + Math.sin(a) * 22); g.stroke();
    }
    g.fillStyle = "#5A1A14"; g.beginPath(); g.arc(wx, 520, 8, 0, Math.PI * 2); g.fill();
  }
});
// Timeline plate (S17): 1602 to 1799 with ticks.
// Round 1c: tick terakhir dulu dihitung 1602 + i*50 = "1802" (salah);
// sekarang tahun ditulis eksplisit, tick terakhir "1799" merah besar.
const timelineTex = () => ctex("vocTimeline", 1024, 256, (g) => {
  g.fillStyle = "#2A2418"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#C9A227"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(90, 128); g.lineTo(910, 128); g.stroke();
  g.textAlign = "center";
  const years = [1602, 1652, 1702, 1752, 1799];
  for (let i = 0; i < 5; i++) {
    // Round 1f: the old spacing (60 + i*226) put "1799" at x 964, so it
    // was clipped at the canvas edge (1034 > 1024) and read tight against
    // the board's right edge. New spacing (90 + i*205) keeps every year
    // inside the canvas with margin on both sides.
    const x = 90 + i * 205;
    g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 156); g.stroke();
    if (i === 4) {
      g.fillStyle = "#A02820"; g.font = "800 64px Poppins, sans-serif";
    } else {
      g.fillStyle = "#F2E8CE"; g.font = "800 56px Poppins, sans-serif";
    }
    g.fillText(String(years[i]), x, 220);
  }
});
// Soft white disc for smoke puffs and the sun.
const softDiscTex = () => ctex("vocSoftDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// ---------------- per-shot sun (round 1c) ----------------
// The same big white sun in every day shot was a 1b QA fail. Each shot
// now gets its own sun: screen position (ndc x/y), disc scale, colour,
// opacity. Dawn/dusk = big low orange; day = smaller, varied side;
// grey = small pale dim sun behind the clouds.
const SUN_SPOT: Record<number, { x: number; y: number; s: number; c: string; o: number }> = {
  // Round 1e: the day suns were all s36-46 warm white at similar spots,
  // so they read as the same big white sun in 8 shots. Now smaller
  // (s22-28), warmer and more varied in colour, spread across the sky.
  // Dusk/grey suns (S05/S10/S13/S14/S16/S17/S18/S21) already read well
  // and are unchanged.
  // Round 1f: S01 sun (0.55, 0.6) peeked from behind the "17x" board's
  // top-right corner. Moved to (0.75, 0.7), clear of the board.
  // S15/S19 suns shrunk (22 -> 18, 20 -> 16): in the 1e stills they
  // still read as big white blobs next to the flat cards.
  1: { x: 0.75, y: 0.7, s: 26, c: "#FFD890", o: 1 },
  2: { x: -0.45, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  3: { x: -0.3, y: 0.75, s: 24, c: "#FFE0A0", o: 1 },
  4: { x: 0.6, y: 0.55, s: 26, c: "#FFC870", o: 1 },
  5: { x: -0.35, y: 0.55, s: 60, c: "#FFB060", o: 1 },
  6: { x: 0.15, y: 0.6, s: 28, c: "#FFD890", o: 1 },
  7: { x: -0.5, y: 0.7, s: 24, c: "#FFE8B0", o: 1 },
  8: { x: -0.5, y: 0.7, s: 24, c: "#FFE0A0", o: 1 },
  9: { x: 0.45, y: 0.75, s: 24, c: "#FFD890", o: 1 },
  10: { x: -0.55, y: 0.5, s: 75, c: "#FF9040", o: 1 },
  11: { x: -0.35, y: 0.72, s: 26, c: "#FFD890", o: 1 },
  12: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  13: { x: 0.2, y: 0.7, s: 26, c: "#D8D8D8", o: 0.5 },
  14: { x: -0.3, y: 0.65, s: 24, c: "#D8D8D8", o: 0.5 },
  15: { x: 0.6, y: 0.55, s: 18, c: "#FFE8B0", o: 1 },
  16: { x: -0.45, y: 0.75, s: 42, c: "#FFE8B0", o: 1 },
  17: { x: 0.55, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  18: { x: 0.1, y: 0.7, s: 22, c: "#D8D8D8", o: 0.5 },
  19: { x: 0.5, y: 0.6, s: 16, c: "#D8D8D8", o: 0.5 },
  20: { x: -0.55, y: 0.6, s: 26, c: "#FFD890", o: 1 },
  21: { x: -0.5, y: 0.55, s: 70, c: "#FF9040", o: 1 },
};

// ---------------- builders ----------------
type Ship = { g: THREE.Group; flag: THREE.Mesh; sails: THREE.Mesh[] };

// Fort, now exposing the pole and the gate too (round 1c occluder fixes
// need to move/hide them per shot; the 1b fix hid only the south wall
// and the gate stayed, still blocking S08/S16).
const makeFort = (): { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Mesh[]; southWall: THREE.Mesh; pole: THREE.Mesh; gate: THREE.Mesh } => {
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
  // Round 1d: tiang dipindah ke sepertiga kanan (x 0 -> 1.0) karena di
  // test 1c tiang di tengah frame membelah peta S16 persis di tengah.
  // Tiang + bendera hanya tampil di S16 (update), jadi posisi baru ini
  // aman untuk semua shot. Bendera ikut ke x 1.55 (tepi kanan 2.05,
  // muat dalam setengah lebar terlihat di z 0 / mid S16: 2.08).
  // Round 1f: the flag STILL clipped at the right edge in S16 (1e QA):
  // the flag waves (rotation.y +-0.22) and its right edge swung to
  // 2.16 > 2.08. Pole 1.0 -> 0.8, flag 1.55 -> 1.35 (right edge 1.85 +
  // wave 0.11 = 1.96 < 2.08, clear).
  const pole = cyl(0.05, 0.06, 3.4, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
  pole.position.set(0.8, 3.2, 0); g.add(pole);
  const flag = plane(1.0, 0.62, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
  flag.position.set(1.35, 4.5, 0); flag.layers.set(NOINK); g.add(flag);
  return { g, flag, cannons, southWall, pole, gate };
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
  private sunHalo: ReturnType<typeof makeSunHalo>;
  private sunCache = new Map<number, THREE.Vector3>();
  private discCache = new Map<number, THREE.Vector3>();
  private sea: THREE.Mesh; private seaTex: THREE.Texture;
  private fgWaves!: THREE.Group;
  private maluku: THREE.Group; private laut: THREE.Group; private benteng: THREE.Group;
  private banda: THREE.Group; private props: THREE.Group;
  private skyLife: THREE.Group;
  private flags: THREE.Mesh[] = [];
  private sails: THREE.Mesh[] = [];
  private assetUpdates: ((t: number) => void)[] = [];
  private mainShip: Ship; private smallShips: Ship[] = []; private fleetShips: Ship[] = []; private farShip: Ship;
  private fort!: { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Mesh[]; southWall: THREE.Mesh; pole: THREE.Mesh; gate: THREE.Mesh };
  private flagPole!: THREE.Mesh; private lautCannon!: THREE.Mesh; private lautCannonCarriage!: THREE.Group;
  private dockS02!: THREE.Group;
  private s02FlagPole!: THREE.Mesh; private s02Flag!: THREE.Mesh;
  private pierGroup!: THREE.Group;
  private fgPier!: THREE.Group; private fgPierS05!: THREE.Group;
  private map17x!: THREE.Mesh; private deskGroup!: THREE.Group;
  private deskFlagVoc!: THREE.Mesh; private deskFlagDutch!: THREE.Mesh;
  private spiceTable!: THREE.Group; private tradeTable!: THREE.Group;
  private fgGrass!: THREE.Group; private fgTown!: THREE.Group;
  private mapTable!: THREE.Group;
  private nusantaraMap!: THREE.Mesh; private fortMarkers: THREE.Group[] = [];
  private bannerL!: THREE.Mesh; private bannerR!: THREE.Mesh;
  private dust = new Dust();
  private spiceSacks!: THREE.Group; private townFlags: THREE.Texture[] = [];
  private deskPole!: THREE.Mesh;
  private mapPlane!: THREE.Mesh; private routeLine!: THREE.Mesh;
  private seal!: THREE.Mesh; private counterCv!: HTMLCanvasElement; private counterTex!: THREE.CanvasTexture;
  private counterPlane!: THREE.Mesh; private lastCounter = -1;
  // Round 1g: the two counter posts are stored (they were anonymous
  // boxes, ungated, leaking into every shot facing the origin) so
  // update() can gate them to S14 only. s14Patches = S14-only ground
  // patch discs. cloudGroups = all 9 drifting clouds with base Y, so
  // update() can lower them for the S15/S19 card shots only.
  private counterPosts: THREE.Mesh[] = [];
  private s14Patches!: THREE.Group;
  private cloudGroups: { g: THREE.Group; baseY: number }[] = [];
  private stamp!: THREE.Group; private plaque1800!: THREE.Group; private dutchFlag!: THREE.Mesh; private vocFlagPole!: THREE.Mesh;
  private bataviaSign!: THREE.Mesh; private year1621!: THREE.Mesh; private big17x!: THREE.Mesh;
  private chestLid!: THREE.Mesh; private cannonPuff!: THREE.Mesh; private fallingTree!: THREE.Group;
  private fallingTreeAsset!: Asset;
  private panelScales!: THREE.Mesh; private panelLock!: THREE.Mesh; private panelMap!: THREE.Mesh;
  private stage15!: THREE.Group; private stage19!: THREE.Group;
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
    // ---- sky dome (gradient per phase) + sun halo (core + 2 glow halos) ----
    this.skyTex = {
      dawn: ctex("vocSky_dawn", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a6a98"); gr.addColorStop(0.55, "#7a90b8"); gr.addColorStop(0.8, "#e8b890"); gr.addColorStop(1, "#e8b890"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      day: ctex("vocSky_day", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a5480"); gr.addColorStop(0.55, "#5a7ab0"); gr.addColorStop(0.8, "#a8c0d8"); gr.addColorStop(1, "#e8d8b8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      dusk: ctex("vocSky_dusk", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3458"); gr.addColorStop(0.55, "#5a4a78"); gr.addColorStop(0.8, "#d87858"); gr.addColorStop(1, "#f09048"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      grey: ctex("vocSky_grey", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#454e60"); gr.addColorStop(0.55, "#5f6a7e"); gr.addColorStop(0.8, "#8a94a4"); gr.addColorStop(1, "#9aa4b4"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
    };
    this.skyMat = new THREE.MeshBasicMaterial({ map: this.skyTex.day, side: THREE.BackSide, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 16, 12), this.skyMat);
    this.sky.layers.set(NOINK); R.add(this.sky);
    // Round 1c: sun is now the makeSunHalo asset (core + 2 halos, pulsing),
    // positioned per shot from SUN_SPOT. Replaces the single white disc.
    this.sunHalo = makeSunHalo();
    R.add(this.sunHalo.g);
    // ---- clouds (six volumetric 3D clouds, drifting +x) ----
    // Round 1e: the old six flat cloudHD planes read as white blobs /
    // discs (a flat plane has no volume, and its top was cut at the
    // frame edge). Now six real makeCloud3D clusters at lower heights
    // (y 13-17, inside the frame), mostly CLOUD_DAY, one CLOUD_GOLD.
    // Each drifts +x and wraps on its own update (assetUpdates).
    const skyClouds: [number, number, number, number, boolean][] = [
      [-30, 15, -34, 1.4, false], [-17, 13, -30, 1.0, false], [-4, 16, -36, 1.5, false],
      [9, 14, -32, 1.1, true], [22, 17, -38, 1.3, false], [33, 13, -30, 0.9, false],
    ];
    skyClouds.forEach(([x, y, z, s, gold], i) => {
      const c = makeCloud3D(101 + i * 7, gold ? CLOUD_GOLD : CLOUD_DAY, s);
      c.g.position.set(x, y, z); R.add(c.g); this.assetUpdates.push(c.update);
      this.cloudGroups.push({ g: c.g, baseY: y }); // round 1g: lowerable for S15/S19
    });
    // ---- sea (shared backdrop, scrolling) ----
    // Round 1f (FASE 1): repeat 24 -> 16 (tile 25 m, so each wave crest
    // is ~4-6 m and reads at still distance) and the material colour
    // #2E5A6A -> #6A8A9A (the dark multiply crushed the light crest
    // strokes; the lighter tint lets the wave texture survive).
    this.seaTex = water(); this.seaTex.wrapS = this.seaTex.wrapT = THREE.RepeatWrapping; this.seaTex.repeat.set(16, 16);
    this.sea = plane(400, 400, lam("vocSea", () => ({ color: "#6A8A9A", map: this.seaTex })));
    this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.05; R.add(this.sea);
    // ---- foreground waves (round 1e): 5 elongated foam streaks in the
    // near sea (z 2.5-5, y 0.02-0.05), drifting slowly, so the sea shots
    // have a foreground layer instead of a flat blue band at the bottom.
    // Gated per shot in update() (sea shots + the S15/S19 cards). The
    // soft disc texture stretched wide reads as a foam streak.
    this.fgWaves = new THREE.Group(); R.add(this.fgWaves);
    const waveSpots: [number, number, number, number][] = [
      [-2.5, 2.8, 2.6, 0.5], [0.5, 3.4, 3.2, 0.55], [2.8, 2.6, 2.2, 0.45],
      [-1.0, 4.4, 3.8, 0.6], [1.8, 4.8, 2.8, 0.5],
    ];
    waveSpots.forEach(([x, z, w, o], i) => {
      const m = plane(w, 0.14, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#BFE0F0", transparent: true, opacity: o, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = (i % 2 ? 1 : -1) * 0.08;
      m.position.set(x, 0.02 + (i % 3) * 0.01, z); m.userData.bx = x; m.layers.set(NOINK); this.fgWaves.add(m);
    });
    // ---- sky life (round 1c): volumetric 3D clouds + distant islands +
    // birds, for the wide sea/sky shots (S02, S03, S05, S06, S07, S13,
    // S17, S19, S21). Gated per shot in update(); the islands sit far
    // enough (z -35) to read as horizon, never as foreground blobs.
    this.skyLife = new THREE.Group(); R.add(this.skyLife);
    // Round 1e: the old heights (16/18/14) put the clouds at the top
    // edge, cut off and reading as discs. Lowered so the whole cloud
    // sits inside the frame; cloudB scaled down (1.3 -> 1.15).
    const cloudA = makeCloud3D(21); cloudA.g.position.set(-10, 13, -28); this.skyLife.add(cloudA.g); this.assetUpdates.push(cloudA.update);
    const cloudB = makeCloud3D(33, CLOUD_GOLD, 1.15); cloudB.g.position.set(12, 14, -32); this.skyLife.add(cloudB.g); this.assetUpdates.push(cloudB.update);
    const cloudC = makeCloud3D(47, CLOUD_GOLD, 0.9); cloudC.g.position.set(2, 12, -26); this.skyLife.add(cloudC.g); this.assetUpdates.push(cloudC.update);
    // Round 1g: same lowerable registry for the skyLife clouds.
    this.cloudGroups.push({ g: cloudA.g, baseY: 13 }, { g: cloudB.g, baseY: 14 }, { g: cloudC.g, baseY: 12 });
    const isl1 = makeDistantIsland(7, 1.1); isl1.g.position.set(-13, 0, -36); this.skyLife.add(isl1.g);
    const isl2 = makeDistantIsland(5, 0.8); isl2.g.position.set(15, 0, -40); this.skyLife.add(isl2.g);
    const birds = makeBirds(5); birds.g.position.set(0, 9, -18); this.skyLife.add(birds.g); this.assetUpdates.push(birds.update);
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
    // ---- ships (round 1c: fluyt rebuild from assets.ts) ----
    // Default flag texture (VOC) on every ship at creation; the S06
    // branch overrides it per ship with the town flags.
    const setDefaultFlag = (sh: Ship) => {
      const m = sh.flag.material as THREE.MeshLambertMaterial;
      m.map = flagTex(); m.needsUpdate = true;
    };
    this.mainShip = makeFluytShip(1.4, true); this.mainShip.g.layers.set(NOINK);
    this.mainShip.sails.forEach((s) => s.layers.set(NOINK));
    setDefaultFlag(this.mainShip);
    this.flags.push(this.mainShip.flag); this.sails.push(...this.mainShip.sails); this.laut.add(this.mainShip.g);
    for (let i = 0; i < 6; i++) {
      const s = makeFluytShip(0.7, false); s.sails.forEach((sa) => sa.layers.set(NOINK));
      setDefaultFlag(s);
      this.flags.push(s.flag); this.sails.push(...s.sails);
      this.smallShips.push(s); this.laut.add(s.g);
    }
    for (let i = 0; i < 13; i++) {
      const s = makeFluytShip(0.7, false); s.sails.forEach((sa) => sa.layers.set(NOINK));
      setDefaultFlag(s);
      this.flags.push(s.flag); this.sails.push(...s.sails);
      this.fleetShips.push(s); this.laut.add(s.g);
    }
    this.farShip = makeFluytShip(0.8, false); this.farShip.sails.forEach((sa) => sa.layers.set(NOINK));
    setDefaultFlag(this.farShip);
    this.flags.push(this.farShip.flag); this.sails.push(...this.farShip.sails);
    this.laut.add(this.farShip.g);
    // fort flag waves too
    this.flags.push(this.fort.flag);
  }

  // ---- ENV_MALUKU: island, nutmeg trees, volcano, spice table, trade table ----
  private buildMaluku() {
    const g = this.maluku;
    const island = new THREE.Mesh(new THREE.CircleGeometry(26, 24), lam("vocIsland", () => ({ color: "#4A6A3A", map: grassHD() })));
    island.rotation.x = -Math.PI / 2; island.position.y = 0.01; island.receiveShadow = true; g.add(island);
    const sand = new THREE.Mesh(new THREE.CircleGeometry(30, 24), lam("vocSand", () => ({ color: "#C8B088" })));
    sand.rotation.x = -Math.PI / 2; sand.position.y = -0.02; g.add(sand);
    // Volcano (Gunung Api) in the distance: layered cone + crater + smoke
    // that RISES (assets.ts). Replaces the flat cone + in-place puffs.
    const volcano = makeVolcano(9, 7);
    volcano.g.position.set(-14, 0, -22); g.add(volcano.g); this.assetUpdates.push(volcano.update);
    // Nutmeg trees (assets.ts, botanically correct: broad glossy leaves,
    // hanging pale fruits, one split fruit with red mace). Replaces the
    // old makePalm "nutmeg palms".
    const treeSpots: [number, number, number][] = [[-6, -4, 3.2], [6.5, -5, 3.6], [-8, 2, 2.8], [8, 3, 3.0], [-3, -8, 3.4]];
    treeSpots.forEach(([x, z, h]) => {
      const t = makeNutmegTree(h); t.g.position.set(x, 0, z); g.add(t.g); this.assetUpdates.push(t.update);
    });
    // Falling nutmeg tree (S12 only, posed in update).
    this.fallingTreeAsset = makeNutmegTree(3.0);
    this.fallingTree = this.fallingTreeAsset.g; this.fallingTree.position.set(2.2, 0, -2);
    g.add(this.fallingTree); this.assetUpdates.push(this.fallingTreeAsset.update);
    // Spice table (S01, S11 ONLY, gated in update): dark wood table +
    // readable spice piles (wrinkled nutmeg + split fruit with red mace,
    // lacy red mace arils, dark clove buds). The old smooth blobs read as
    // "pala tidak terbaca" (S01) and "rempah hanya blob polos" (S11).
    // Round 1c: the table is gated OUT of S04 and S20 (the nutmeg sphere
    // at (-0.7, 1.05, 0) hid the S04 pedagang's legs and covered the S20
    // pejabat's chest as a brown dome).
    const spiceTable = new THREE.Group();
    const table = box(2.6, 0.14, 1.2, lam("vocTableWood", () => ({ color: "#4A3220", map: planksHD() })));
    table.position.set(0, 0.85, 0); spiceTable.add(table);
    [[-0.9, 0.9], [0.9, 0.9]].forEach(([x, z]) => { const leg = box(0.12, 0.85, 0.12, lam("vocTableLeg", () => ({ color: "#3A2A1A" }))); leg.position.set(x, 0.42, z); spiceTable.add(leg); });
    const nutmeg = makeSpicePile("nutmeg", 5); nutmeg.g.position.set(-0.7, 0.92, 0); spiceTable.add(nutmeg.g);
    const mace = makeSpicePile("mace", 5); mace.g.position.set(0, 0.92, 0); spiceTable.add(mace.g);
    const clove = makeSpicePile("clove", 6); clove.g.position.set(0.7, 0.92, 0); spiceTable.add(clove.g);
    this.spiceTable = spiceTable; g.add(spiceTable);
    // S04 trade table (assets.ts): balance scales + coin stacks + sacks,
    // at the pedagang's left so his legs stay clear of the table.
    const tradeTable = makeTradeTable();
    tradeTable.g.position.set(-0.6, 0, -0.5); this.tradeTable = tradeTable.g; g.add(tradeTable.g);
    // VOC flag pole + trade table (S04 ONLY, gated in update).
    // Batch 1b: tiang dan bendera digeser ke kanan (x -1.6 ke -1.2,
    // bendera -1.05 ke -0.65) supaya masuk frame S04; di shot lain
    // bendera ini dulu hanya selipan di pojok atau di luar frame.
    const pole = cyl(0.05, 0.06, 3.6, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
    pole.position.set(-1.2, 1.8, -1.5); g.add(pole); this.flagPole = pole;
    this.vocFlagPole = plane(1.1, 0.68, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    this.vocFlagPole.position.set(-0.65, 3.2, -1.5); this.vocFlagPole.layers.set(NOINK); g.add(this.vocFlagPole);
    this.flags.push(this.vocFlagPole);
    // Foreground grass tufts (assets.ts): fill the empty lower green
    // field in S01/S04/S20 (old law max 25% empty, was 30-40%).
    // Foreground grass tufts (fill the empty lower field). Round 1e:
    // 3 tufts -> 9, spread x -3..3 at z 1.5-4, scales 1.0-1.8, so the
    // land shots have a living foreground instead of a flat green band.
    // Round 1f: MOVED BACK (z 1.5-4 -> 0.6-1.8) and SHRUNK (1.0-1.8 ->
    // 0.6-1.0). The 1e tufts sat 0-1.5 m from the cameras (S01 z 4.2,
    // S20 z 5.6) and rendered as GIANT blades crossing 40% of the frame
    // with white balls on the chest/text. Now they sit at the bottom edge
    // of the frame, 1.7+ m from the nearest camera (S12 z 3.5), as a
    // foreground grass fringe, not a wall.
    const fgGrass = new THREE.Group();
    const fgTufts: [number, number, number, number][] = [
      [-2.8, 1.2, 61, 0.9], [-1.4, 0.8, 63, 0.7], [-0.2, 1.5, 65, 1.0],
      [1.2, 0.9, 67, 0.8], [2.6, 1.3, 69, 0.9], [-2.0, 1.8, 71, 1.0],
      [0.4, 1.7, 73, 0.7], [2.0, 1.6, 75, 0.8], [-0.9, 1.1, 77, 0.7],
    ];
    fgTufts.forEach(([x, z, seed, sc]) => {
      const tuft = makeGrassTuft(seed, sc); tuft.g.position.set(x, 0, z); fgGrass.add(tuft.g);
      this.assetUpdates.push(tuft.update);
    });
    this.fgGrass = fgGrass; g.add(fgGrass);
    // Batch 1b: karung rempah foreground S11 (lapisan depan, mengisi
    // lapangan hijau kosong di bawah meja). Gated S11 di update.
    // Round 1e: the old bare spheres (r 0.28 at +-0.35, z 1.2) were huge
    // (~37% of frame width each, cut at the edges) and featureless.
    // Now real tied sacks (makeSack: sphere + cinch band + tie), r 0.2,
    // spread to +-0.5 and pulled in to z 0.6, darker burlap #6B5A44.
    // S11 camera: z 4.2, fov 48, look y 0.8; visible half-width at z 0.6
    // is 0.90, so a sack at x 0.5 (spans 0.3..0.7) sits at the third,
    // not cut at the edge.
    const sacks = new THREE.Group();
    [-0.5, 0.5].forEach((x) => {
      const sack = makeSack(0.2); sack.g.position.set(x, 0, 0.6); sacks.add(sack.g);
    });
    this.spiceSacks = sacks; g.add(sacks);
  }

  // ---- ENV_LAUT: harbour pier, sea map, cannon (S02) ----
  private buildLaut() {
    const g = this.laut;
    // Wooden pier (S05 Banten ONLY, gated in update). Round 1c: the pier
    // used to show in every sea shot; in S21 it read as a brown dock
    // ribbon across the frame covering the distant ship, and in S03 as
    // a brown table behind the map.
    const pierGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const post = cyl(0.09, 0.11, 1.6, lam("vocPierPost", () => ({ color: "#4A3220" })), 8);
      post.position.set(-4 + i * 1.6, 0.4, -2); pierGroup.add(post);
    }
    const pier = box(9, 0.16, 1.4, lam("vocPier", () => ({ color: "#6B4A2A", map: planksHD() })));
    pier.position.set(0, 1.1, -2); pierGroup.add(pier);
    // pepper sacks on the pier
    for (let i = 0; i < 4; i++) {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), lam("vocSack", () => ({ color: "#8A7A5A" })));
      sack.scale.set(1, 0.8, 1); sack.position.set(-3 + i * 1.1, 1.35, -2); sack.castShadow = true; pierGroup.add(sack);
    }
    this.pierGroup = pierGroup; g.add(pierGroup);
    // sea map plane (S03), flat on the water like a chart. Round 1e:
    // the parchment (#E8DCC0) blew out white under the 3.0 sun. A
    // #A89878 material colour dims it to a readable tan chart.
    this.mapPlane = plane(5.2, 3.2, new THREE.MeshLambertMaterial({ map: mapTex(), color: "#A89878" }));
    this.mapPlane.rotation.x = -Math.PI / 2; this.mapPlane.rotation.z = 0.15; this.mapPlane.position.set(0, 0.06, 0);
    this.mapPlane.layers.set(NOINK); g.add(this.mapPlane);
    // gold route line on the map, grows with the shot (scaled in update)
    this.routeLine = plane(3.6, 0.1, new THREE.MeshBasicMaterial({ color: "#C9A227" }));
    this.routeLine.rotation.x = -Math.PI / 2; this.routeLine.rotation.z = 0.15;
    this.routeLine.position.set(0, 0.09, 0); this.routeLine.layers.set(NOINK); g.add(this.routeLine);
    // Cannon behind the soldiers (S02 ONLY, gated in update).
    // Batch 1b: meriam ini dulu tidak di-gate dan muncul di tepi kanan
    // S03, S06, S13, S21.
    // Round 1c: dipindah ke dalam frame (x 2.2 ke 1.2, z -3 ke -2.5),
    // diperbesar (r 0.16 ke 0.2, panjang 1.3 ke 1.5) dan diberi kereta
    // kayu supaya terbaca sebagai meriam, bukan batang hitam tipis.
    // Round 1e: the 1c barrel (rotation.x, axis along Z, seen end-on)
    // still read as a black blob half-buried in the carriage. Rebuilt
    // to read in PROFILE: barrel along X (rotation.z), r 0.26, length
    // 1.9, lighter iron #3A3A40 (not near-black #1A1A1A); carriage
    // reoriented 0.9 long in X; 2 spoked wheels (r 0.3) so the whole
    // gun reads as a cannon from the front.
    const cannon = cyl(0.26, 0.28, 1.9, lam("vocCannon", () => ({ color: "#3A3A40" })), 12);
    cannon.rotation.z = Math.PI / 2; cannon.position.set(1.2, 0.62, -2.5); g.add(cannon);
    this.lautCannon = cannon;
    const carriage = new THREE.Group();
    const carriageBox = box(0.9, 0.22, 0.5, lam("vocCannonCarriage", () => ({ color: "#4A3220" })));
    carriageBox.position.set(1.2, 0.18, -2.5); carriage.add(carriageBox);
    [0.8, 1.6].forEach((wx) => {
      const wheel = cyl(0.3, 0.3, 0.08, lam("vocCannonWheel", () => ({ color: "#3A2A1A" })), 14);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.3, -2.5); carriage.add(wheel);
      const hub = cyl(0.07, 0.07, 0.12, lam("vocCannonHub", () => ({ color: "#C9A227" })), 8);
      hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.3, -2.5); carriage.add(hub);
    });
    g.add(carriage); this.lautCannonCarriage = carriage;
    // VOC flag behind the S02 soldiers (storyboard: bendera VOC di atas
    // prajurit). The maluku flag pole is not visible in S02 (maluku is
    // gated out), so this shot gets its own flag in the laut group.
    const s02Pole = cyl(0.05, 0.06, 3.2, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
    s02Pole.position.set(-1.5, 1.6, -2); g.add(s02Pole); this.s02FlagPole = s02Pole;
    this.s02Flag = plane(1.0, 0.62, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    this.s02Flag.position.set(-0.95, 2.9, -2); this.s02Flag.layers.set(NOINK); g.add(this.s02Flag);
    this.flags.push(this.s02Flag);
    // Batch 1b: foreground dermaga S02 (lapisan depan, mengisi setengah
    // bawah yang dulu laut biru kosong). Gated S02 di update.
    const fgPier = new THREE.Group();
    const fgDeck = box(7, 0.3, 1.2, lam("vocFgPier", () => ({ color: "#5A3A1A", map: planksHD() })));
    fgDeck.position.set(0, 0.15, 2.8); fgPier.add(fgDeck);
    this.fgPier = fgPier; g.add(fgPier);
    // Round 1e: the S02 soldiers stood ON THE SEA (feet at y 0, sea at
    // y -0.05, no ground under them); the fgPier deck is foreground at
    // the bottom of frame, not under their feet. Now a real dock
    // platform under the soldiers: 6x0.24x2.5, top at y 0.0, spanning
    // x -3..3, z -1.85..0.65, so all three soldiers (x -1.2/0/1.2,
    // z -0.5/-0.7) stand on wood, not water. 2 front posts so the
    // platform reads as a dock, not a floating slab.
    const dockS02 = new THREE.Group();
    const dockDeck = box(6, 0.24, 2.5, lam("vocDockS02", () => ({ color: "#5A3A1A", map: planksHD() })));
    dockDeck.position.set(0, -0.12, -0.6); dockS02.add(dockDeck);
    [-2.5, 2.5].forEach((px) => {
      const post = cyl(0.08, 0.09, 0.5, lam("vocDockPost", () => ({ color: "#3A2A1A" })), 8);
      post.position.set(px, 0.25, 0.6); dockS02.add(post);
    });
    // Round 1f: the 1e dock deck was a bare empty band (30% of the frame
    // is repetitive dock boards, S02 QA). Crates, a sack and a rope coil
    // on the front edge (z 0.35-0.45, x clear of the soldiers at
    // -1.2/0/1.2), so the dock reads as a working harbour, not a floor.
    const dockCrate = box(0.42, 0.42, 0.42, lam("vocDockCrate", () => ({ color: "#6B4A2A", map: planksHD() })));
    dockCrate.position.set(-2.0, 0.21, 0.4); dockS02.add(dockCrate);
    const dockSack = makeSack(0.22); dockSack.g.position.set(2.2, 0, 0.4); dockS02.add(dockSack.g);
    const dockRope = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 16), lam("vocDockRope", () => ({ color: "#8A7A3A" })));
    dockRope.rotation.x = -Math.PI / 2; dockRope.position.set(-0.3, 0.05, 0.45); dockS02.add(dockRope);
    this.dockS02 = dockS02; g.add(dockS02);
    // Batch 1b: foreground dermaga S05 (lapisan depan pelabuhan Banten).
    // Gated S05 di update.
    const fgPier5 = new THREE.Group();
    const fgDeck5 = box(7, 0.3, 1.0, lam("vocFgPier5", () => ({ color: "#5A3A1A", map: planksHD() })));
    fgDeck5.position.set(0, 0.35, 3.0); fgPier5.add(fgDeck5);
    this.fgPierS05 = fgPier5; g.add(fgPier5);
    // Batch 1b: papan "17x" kecil di ujung Eropa pada peta S03
    // (storyboard: 17x muncul di ujung Eropa). Gated S03 di update.
    // Round 1c: dinaikkan (y 0.35 ke 0.9), digeser ke kiri (x -1.26 ke
    // -1.8, keluar dari jalur layar kapal) dan diperbesar (0.9 ke 1.1)
    // karena dulu tertutup layar kapal di locked mid f252.
    this.map17x = plane(1.1, 0.55, new THREE.MeshBasicMaterial({ map: textPlate("voc17xS03", "17x", "#E8C85A", "#241A10", 150), transparent: true }));
    this.map17x.position.set(-1.8, 0.9, -2.7); this.map17x.rotation.x = -0.3; this.map17x.layers.set(NOINK); g.add(this.map17x);
  }

  // ---- ENV_BENTENG: fort, Batavia town, office desk ----
  private buildBenteng() {
    const g = this.benteng;
    // Batch 1b: tanah halaman benteng (tanah padat). Benteng dulu tidak
    // punya tanah sendiri, jadi lantai di dalam benteng adalah bidang
    // laut biru. Lingkaran ini memberi pijakan meja, peti, dan kota.
    // Round 1c: tekstur cobbleHD supaya lantai tidak terbaca sebagai
    // bidang cokelat datar. rep() mengklon tekstur (tekstur ctex
    // di-cache dan dipakai bersama, jadi repeat tidak boleh diubah
    // langsung pada tekstur aslinya).
    const groundMat = lam("vocFortGround", () => ({ color: "#A89878", map: rep(cobbleHD(), 4, 4) }));
    const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 24), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.0; ground.receiveShadow = true; g.add(ground);
    this.fort = makeFort(); g.add(this.fort.g);
    // Batavia town (S10): houses along a river. Round 1c: village-house
    // asset (colonial: dinding putih, atap curam, gable) supaya rumah
    // terbaca sebagai bangunan kolonial Batavia, bukan kotak polos.
    const town = new THREE.Group();
    const townSpots: [number, number, string, string][] = [
      [-3.6, -6, "#E8E0D0", "#8A3A2A"], [-1.8, -7, "#D8D0C0", "#5A3A2A"], [0, -6.5, "#E8E0D0", "#8A3A2A"],
      [1.8, -7, "#D8D0C0", "#5A3A2A"], [3.6, -6, "#E8E0D0", "#8A3A2A"],
    ];
    townSpots.forEach(([x, z, wall, roof], i) => {
      const h = makeVillageHouse(1.6, 1.4, 1.6, { wall, roof, doorLeft: i % 2 === 0, colonial: true });
      h.g.position.set(x, 0, z); town.add(h.g);
    });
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
    // Foreground for S10 (gated in update): grass tufts + crates + sacks
    // fill the empty lower third (was flat ground, 30-40% empty).
    const fgTown = new THREE.Group();
    [[-1.8, 2.0, 51], [1.8, 2.2, 57]].forEach(([x, z, seed]) => {
      const tuft = makeGrassTuft(seed, 1.3); tuft.g.position.set(x, 0, z); fgTown.add(tuft.g);
      this.assetUpdates.push(tuft.update);
    });
    // Round 1e: the old stack (x -1.5, z 1.5) sat on the sightline to
    // the left mainShip (x -2, z -1; sightline x -1.79 at z 1.5), so the
    // crates covered the ship. Moved right to x -0.7, clear of the
    // ship and of the centre BATAVIA sign (y 2.2, far behind).
    const crate = box(0.7, 0.7, 0.7, lam("vocCrate", () => ({ color: "#6B4A2A", map: planksHD() })));
    crate.position.set(-0.7, 0.35, 1.5); fgTown.add(crate);
    const crate2 = box(0.5, 0.5, 0.5, lam("vocCrate", () => ({ color: "#5A3A22", map: planksHD() })));
    crate2.position.set(-0.65, 0.95, 1.5); crate2.rotation.y = 0.4; fgTown.add(crate2);
    const sackT = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lam("vocSack", () => ({ color: "#8A7A5A" })));
    sackT.scale.set(1, 0.8, 1); sackT.position.set(1.6, 0.22, 1.8); fgTown.add(sackT);
    this.fgTown = fgTown; g.add(fgTown);
    // office desk (S08 treaty table + S18 office desk, gated in update):
    // dark desk + a real 3D document stack. Batch 1b: dokumen dulu
    // bidang datar yang dilihat nyaris dari samping (tidak kelihatan)
    // dan meja ini bocor ke S09 sebagai garis putih terang; sekarang
    // mejanya hanya muncul di S08 dan S18.
    // Round 1c: tumpukan dokumen dipindah ke tepi belakang meja
    // (z -0.35..-0.22, di bawah tangan pejabat S18) supaya stempel
    // menekan tepat di atas dokumen teratas; di S08 dokumen tetap
    // terbaca sebagai surat perjanjian di antara kedua penandatangan.
    // Round 1d (anatomy: meja sebagai benda sungguhan, bukan slab datar;
    // re-stage wowo "ini kenapa nembus meja"): lebar 2.4 -> 1.8 supaya
    // muat penuh di kamera S08 yang maju (lebar terlihat 2.00 m di
    // z 3.65); APRON depan menutup kolong meja sehingga kaki/badan bawah
    // TIDAK PERNAH kelihatan lewat bawah meja (penyebab "nembus meja"
    // di test 1c: slab melayang tanpa kaki/apron, kamera rendah melihat
    // badan bawah lewat kolong); kaki bubut + list kuningan di tepi
    // depan; dokumen diatur ulang supaya tiap tangan penandatangan
    // bertumpu di atas satu dokumen (pejabat di doc1, raja di doc2);
    // segel lilin merah + pita di doc1 (beat storyboard: "red wax seal");
    // tempat tinta + pena bulu di pojok kanan meja.
    const deskGroup = new THREE.Group();
    // Round 1f (FASE 3): the desk narrowed 1.8 -> 1.6 (desk, apron,
    // bead; legs +-0.8 -> +-0.7) and the apron shortened 0.55 -> 0.4
    // (now y 0.3..0.7, bead at y 0.7). The 1e desk front filled ~45% of
    // the S18 frame; the narrower, shorter front plus the S18-only
    // z -0.25 move in update() shrinks it for real, not just the apron.
    const desk = box(1.6, 0.14, 1.2, lam("vocDesk", () => ({ color: "#2E2418", map: planksHD() })));
    desk.position.set(0, 0.8, 0); deskGroup.add(desk);
    // Round 1e: apron 0.72 -> 0.55 (the dark front filled ~45% of the
    // S18 frame). Shorter apron + the pulled-back camera (story.ts)
    // shrink the dark front; the turned legs show below it.
    // Round 1f: apron 0.55 -> 0.4 (y 0.3..0.7). The pejabat's legs stay
    // hidden behind the desk even with the shorter apron: the sightline
    // from the S18 mid camera to his legs passes through the desk front
    // (ray-trace, proj_1f.py).
    const apron = box(1.6, 0.4, 0.06, lam("vocDeskApron", () => ({ color: "#241A10", map: planksHD() })));
    apron.position.set(0, 0.5, 0.52); deskGroup.add(apron);
    // Round 1e: the brass bead (#C9A227) read as a bright yellow line
    // across the desk front. Muted to #8A7A3A.
    const bead = box(1.6, 0.03, 0.02, lam("vocDeskBead", () => ({ color: "#8A7A3A" })));
    bead.position.set(0, 0.7, 0.56); deskGroup.add(bead);
    [[-0.7, -0.5], [0.7, -0.5], [-0.7, 0.5], [0.7, 0.5]].forEach(([x, z]) => {
      const leg = cyl(0.05, 0.06, 0.73, lam("vocDeskLeg", () => ({ color: "#2E2418" })), 8);
      leg.position.set(x, 0.365, z); deskGroup.add(leg);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16), lam("vocDeskRing", () => ({ color: "#C9A227" })));
      ring.position.set(x, 0.4, z); ring.rotation.x = Math.PI / 2; deskGroup.add(ring);
    });
    const docSpots: [number, number, number][] = [[-0.45, 0.9, -0.3], [0.45, 0.95, -0.35], [0.0, 1.0, -0.2]];
    docSpots.forEach(([x, y, z], i) => {
      // Round 1e: the documents (#E8DCC0) blew out white in S18.
      // Dimmed to #C8B898 (still reads as paper, in S08 and S18).
      // Round 1f: the 1e colour dim was invisible in the still: the
      // TONE lit multiplier (~1.8x) still blew the flat colour out.
      // Now the documents carry the docTex texture (paint.ts): ruled
      // text lines + red seal + signature on a darker parchment base,
      // so the average luminance drops and the paper reads as WRITTEN,
      // not a blank glowing slab. The texture is the fix, not the colour.
      const doc = box(0.7, 0.05, 0.9, lam("vocDocTex", () => ({ color: "#C8B898", map: docTex() })));
      doc.position.set(x, y, z); doc.rotation.y = (i - 1) * 0.12; deskGroup.add(doc);
    });
    // Red wax seal + ribbon on the pejabat's document (doc1).
    const seal = cyl(0.09, 0.1, 0.02, lam("vocWax", () => ({ color: "#A02820" })), 16);
    seal.position.set(-0.45, 0.94, -0.3); deskGroup.add(seal);
    [[0.15, 0.3], [-0.12, -0.25]].forEach(([dx, rz]) => {
      const rib = box(0.03, 0.01, 0.18, lam("vocWaxRibbon", () => ({ color: "#A02820" })));
      rib.position.set(-0.45 + dx, 0.93, -0.18); rib.rotation.y = rz; deskGroup.add(rib);
    });
    // Inkwell + quill at the desk's right corner (clear of both hands:
    // pejabat hand x -0.37, raja hand x 0.54).
    const inkwell = cyl(0.05, 0.06, 0.09, lam("vocInkwell", () => ({ color: "#1A1A1A" })), 12);
    inkwell.position.set(0.72, 0.915, -0.45); deskGroup.add(inkwell);
    const ink = cyl(0.04, 0.04, 0.01, lam("vocInk", () => ({ color: "#050505" })), 12);
    ink.position.set(0.72, 0.96, -0.45); deskGroup.add(ink);
    const quill = box(0.02, 0.3, 0.01, lam("vocQuill", () => ({ color: "#F2EEE2" })));
    quill.position.set(0.78, 1.02, -0.46); quill.rotation.z = 0.45; deskGroup.add(quill);
    this.deskGroup = deskGroup; g.add(deskGroup);
    // Round 1d: VOC banners on the north wall (z -2.68, in front of the
    // wall face at z -2.7) break the flat tan wall band across the
    // mid-frame in S08/S16. BannerL gated 8/16, bannerR gated 8 only
    // (S16's right third is the flag pole). Each banner is a flag
    // texture plane with a wooden rod on top; at the S08 mid camera the
    // wall is 6.65 m away, so the banners sit at 93% of the frame
    // half-width, just inside the frame.
    const bannerMat = new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide });
    const rodMat = lam("vocBannerRod", () => ({ color: "#3A2A1A" }));
    // Round 1f: the banners at x +-1.7 were cut at both frame edges in
    // S08 (the S08 mid camera sees only 1.73 m half-width at the wall).
    // Moved inward to +-1.25 (outer edge 1.525 = 88% of half-width).
    const bannerL = plane(0.55, 0.95, bannerMat);
    bannerL.position.set(-1.25, 1.15, -2.68); bannerL.layers.set(NOINK); g.add(bannerL);
    const rodL = cyl(0.02, 0.02, 0.6, rodMat, 8);
    rodL.position.set(-1.25, 1.65, -2.68); rodL.rotation.z = Math.PI / 2; g.add(rodL);
    const bannerR = plane(0.55, 0.95, bannerMat);
    bannerR.position.set(1.25, 1.15, -2.68); bannerR.layers.set(NOINK); g.add(bannerR);
    const rodR = cyl(0.02, 0.02, 0.6, rodMat, 8);
    rodR.position.set(1.25, 1.65, -2.68); rodR.rotation.z = Math.PI / 2; g.add(rodR);
    this.bannerL = bannerL; this.bannerR = bannerR;
    // Batch 1b: tiang bendera meja S18 (bendera VOC/Belanda bertukar
    // saat stampPhase 0.5). Tiang benteng terlalu tinggi untuk frame
    // close-up S18, jadi bendera di sini yang terlihat. Gated S18
    // di update (tiang + kedua bendera).
    // Round 1f: the desk pole (x 0.5) split the S18 frame and the VOC
    // flag (x 0.75) was cut at the right edge. Pole moved to x 0.4, flags
    // to x 0.55 (flag spans 0.25..0.85; visible half-width at z -0.8 is
    // 1.185 m, so the flag clears the right edge by 0.34 m).
    const deskPole = cyl(0.04, 0.05, 2.4, lam("vocPole", () => ({ color: "#3A2A1A" })), 8);
    deskPole.position.set(0.4, 1.2, -0.8); g.add(deskPole); this.deskPole = deskPole;
    this.deskFlagVoc = plane(0.6, 0.38, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
    this.deskFlagVoc.position.set(0.55, 2.1, -0.8); this.deskFlagVoc.layers.set(NOINK); g.add(this.deskFlagVoc);
    this.deskFlagDutch = plane(0.6, 0.38, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    this.deskFlagDutch.position.set(0.55, 2.1, -0.8); this.deskFlagDutch.layers.set(NOINK); g.add(this.deskFlagDutch);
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
    // Volcano (Gunung Api) with rising smoke (assets.ts). Replaces the
    // flat cone + in-place puffs (smoke never read as rising).
    // Round 1e: moved right (x -6 -> -4.5) so more of the cone is in
    // frame (was half cut at the left edge, reading as a black triangle).
    // Round 1f: the Banda volcano (11 m tall at (-4.5, -20)) still
    // dominated the top-left quarter of S13/S14. Shrunk to (8, 6) and
    // moved to (-6, -26): still a landmark, no longer the subject.
    // Round 1g: still a big dark mass in the S14 top-left (test 1f).
    // Shrunk again to (6.5, 5) and moved to (-7, -28): screen area
    // down ~40% (probe: top edge 26.3%T -> 31.0%T at S14 mid).
    const volcano = makeVolcano(6.5, 5);
    volcano.g.position.set(-7, 0, -28); g.add(volcano.g); this.assetUpdates.push(volcano.update);
    // Empty village (S14): leaf-roofed houses, doors open, no people.
    // Batch 1b: posisi dirapatkan ke tengah supaya masuk frustum S14
    // (dulu x -4..4 di z -4.5..1.8, sebagian besar di luar frame);
    // dua rumah mengapit penghitung di z -1.8, tiga di baris belakang.
    // Round 1c: village-house asset dengan varian (dinding/atap/pintu/
    // tiang beda-beda) supaya kelima rumah tidak terbaca sebagai klon.
    // Round 1e: the five houses read as identical brown sheds (same
    // gable, same size, perfect row, black door holes). Enlarged
    // (1.5x1.2 -> 1.8x1.45), each rotated +-0.18 and scaled 0.95-1.11
    // so the row breaks, and the front row pulled forward (z -1.8 ->
    // -1.5) and apart (x +-1.3 -> +-1.5) so the houses overlap less.
    const villageSpots: [number, number, string, string, boolean, number][] = [
      [-2, -4.2, "#D8C8A8", "#8A3A2A", true, 0.25],
      [0, -4.2, "#C8B898", "#5A6A3A", false, 0.25],
      [2, -4.2, "#E8DCC0", "#4A6A8A", true, 0.3],
      [-1.5, -1.5, "#D8C8A8", "#6B4A2A", false, 0.2],
      [1.5, -1.5, "#C8B898", "#8A3A2A", true, 0.25],
    ];
    villageSpots.forEach(([x, z, wall, roof, doorLeft, stilt], i) => {
      const h = makeVillageHouse(1.8, 1.45, 1.8, { wall, roof, doorLeft, stilt });
      h.g.position.set(x, 0, z);
      h.g.rotation.y = (i % 3 - 1) * 0.18;
      h.g.scale.setScalar(0.95 + (i % 3) * 0.08);
      g.add(h.g);
    });
    // Overturned boat on the beach (assets.ts: curved hull, not a box).
    // Round 1c: dari (1.6, 0.15, -2.5) (tersembunyi di balik rumah
    // depan kanan) ke (-0.9, 0.15, -0.6), di celah antara dua rumah
    // depan, di depan garis rumah, supaya terbaca di locked mid f1579.
    const boat = makeCapsizedBoat();
    boat.g.position.set(-0.9, 0.15, -0.6); g.add(boat.g);
    // Lone nutmeg tree (assets.ts, bushy canopy). Round 1c: dari
    // (-2.6, 0, -3.2) (pangkal di luar frame kiri) ke (-1.9, 0, -3.4),
    // di antara rumah belakang, supaya batang + tajuk masuk frame.
    const tree = makeNutmegTree(3.4);
    tree.g.position.set(-1.9, 0, -3.4); g.add(tree.g); this.assetUpdates.push(tree.update);
    // Foreground grass tufts (S14 lower field was 30-40% empty).
    // Round 1e: 2 tufts -> 6, spread across the lower field.
    // Round 1f: moved to z 1.0-2.0 (in front of the new village
    // foreground props at z 2.2-3.0), so the tufts fringe the bottom edge
    // and the props fill the field behind them, not a tuft wall.
    const bandaTufts: [number, number, number, number][] = [
      [-2.2, 1.2, 61, 0.9], [2.2, 1.0, 67, 0.9], [-0.8, 1.6, 71, 1.0],
      [0.9, 1.4, 73, 0.8], [-1.6, 2.0, 79, 1.0], [1.7, 1.8, 83, 0.9],
    ];
    bandaTufts.forEach(([x, z, seed, sc]) => {
      const tuft = makeGrassTuft(seed, sc); tuft.g.position.set(x, 0, z); g.add(tuft.g);
      this.assetUpdates.push(tuft.update);
    });
    // Round 1f: village foreground props filling the empty green field
    // (S14 QA, 40% empty). 2 barrels, 2 crates, 1 sack at z 2.2-3.0,
    // x -1.5..1.5, in front of the counter (z 0) and clear of the
    // capsized boat (-0.9, -0.6). They sit in the lower frame below the
    // counter board, so the field reads as a village square, not a lawn.
    const bandaProps: [number, number, number][] = [
      [-1.2, 2.5, 0], [1.3, 2.8, 0], [-0.3, 2.6, 1], [0.6, 2.4, 1], [0.0, 2.9, 2],
    ];
    bandaProps.forEach(([x, z, kind]) => {
      if (kind === 0) {
        const barrel = cyl(0.22, 0.24, 0.5, lam("vocBarrel", () => ({ color: "#6B4A2A", map: planksHD() })), 12);
        barrel.position.set(x, 0.25, z); g.add(barrel);
      } else if (kind === 1) {
        const crate = box(0.42, 0.42, 0.42, lam("vocBandaCrate", () => ({ color: "#6B4A2A", map: planksHD() })));
        crate.position.set(x, 0.21, z); crate.rotation.y = 0.3; g.add(crate);
      } else {
        const sack = makeSack(0.22); sack.g.position.set(x, 0, z); g.add(sack.g);
      }
    });
    // Round 1g: S14 lower field still reads as one flat green (test 1f).
    // The grassHD blotches are 4-13 m wide on the 48 m island circle, so
    // they read as a uniform wash at this camera distance. Six ground
    // PATCH DISCS (same grassHD texture, one tile per disc so the
    // blotches are 0.5-1.7 m) in varied tints lie flat on the field in
    // the open areas between props/tufts, y 0.03-0.05 (island at 0.01,
    // no z-fight). Round discs, no straight edges, so they read as
    // natural patchiness, not rugs. Gated to S14 only in update().
    this.s14Patches = new THREE.Group();
    const patchDefs: [number, number, number, string][] = [
      [-1.9, 3.6, 1.1, "#4A6A42"], [1.9, 3.4, 1.2, "#2E4A2E"], [0.2, 4.0, 1.0, "#5A6A3A"],
      [-0.6, 1.8, 0.9, "#2E4A2E"], [1.4, 1.6, 0.8, "#4A6A42"], [-2.0, 2.2, 0.9, "#5A6A3A"],
    ];
    patchDefs.forEach(([x, z, r, tint], i) => {
      const geo = new THREE.CircleGeometry(r, 20);
      geo.rotateZ(i * 1.1); // vary blotch orientation per disc (in-plane)
      const disc = new THREE.Mesh(
        geo,
        lam(`vocS14Patch${i}`, () => ({ color: tint, map: grassHD() })),
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(x, 0.03 + (i % 3) * 0.01, z);
      this.s14Patches.add(disc);
    });
    g.add(this.s14Patches);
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
    // Round 1c: segel dipindah ke (0.85, 1.35, 0.45), DI DEPAN layar
    // kapal (layar depan z ~0.2) dan di kanan layar depan (tepi kanan
    // layar x 0.52), supaya "21 TAHUN" terbaca penuh, bukan "21 AHUN".
    this.seal = plane(0.8, 0.8, new THREE.MeshBasicMaterial({ map: sealTex(), transparent: true }));
    this.seal.position.set(0.85, 1.35, 0.45); this.seal.layers.set(NOINK); g.add(this.seal);
    // S09 coin pile: real stacks of coins on a table (assets.ts).
    // Round 1c: 8 koin datar 3x3 dulu terbaca sebagai batang kuning
    // datar; sekarang 3 tumpukan (3/4/5 koin) + koin lepas. Bidang koin
    // besar 3D DIHAPUS: bidang itu menutupi tangan + koin gambar
    // pejabat (people.ts coinAt), itu sebabnya S09 "tidak ada tangan".
    const coinPile = new THREE.Group();
    const coinTable = box(1.6, 0.12, 1.0, lam("vocCoinTable", () => ({ color: "#4A3220", map: planksHD() })));
    coinTable.position.set(0, -0.08, 0); coinPile.add(coinTable);
    [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].forEach(([x, z]) => {
      const leg = box(0.1, 0.85, 0.1, lam("vocCoinTableLeg", () => ({ color: "#3A2A1A" })));
      leg.position.set(x, -0.5, z); coinPile.add(leg);
    });
    // Round 1f: a front apron (dark wood panel, local y -0.6..-0.1 =
    // world y 0.3..0.8) hiding the pejabat's white trousers, which read
    // as two white columns under the table (S09 QA). The apron sits at
    // the table's front edge (z 0.52), in front of the trousers.
    const coinApron = box(1.6, 0.5, 0.05, lam("vocCoinApron", () => ({ color: "#3A2A1A", map: planksHD() })));
    coinApron.position.set(0, -0.35, 0.52); coinPile.add(coinApron);
    const coinStacks = makeCoinStacks(); coinPile.add(coinStacks.g);
    coinPile.position.set(0, 0.9, 0); this.coinPile = coinPile; g.add(coinPile);
    // S12 chest + padlock + chains. Round 1e: the old chest (1.2 wide,
    // 0.6 tall) filled ~45% of the lower frame and hid the pejabat.
    // Scaled 0.75x (0.9 wide, 0.45 tall); lock + shackle scaled with it.
    const chest = new THREE.Group();
    const chestBody = box(0.9, 0.45, 0.53, lam("vocChest", () => ({ color: "#5A3A1A", map: planksHD() })));
    chestBody.position.y = 0.225; chest.add(chestBody);
    this.chestLid = box(0.9, 0.12, 0.53, lam("vocChestLid", () => ({ color: "#6B4A2A", map: planksHD() })));
    this.chestLid.position.set(0, 0.495, -0.21); chest.add(this.chestLid);
    // Round 1c: gembok dinaikkan (badan y 0.55 ke 0.67, lengkung 0.7 ke
    // 0.82) supaya keluar dari zona subtitle (dulu bagian bawah gembok
    // di 71% tinggi frame, tepat di pita subtitle Full Ricks).
    const lock = box(0.18, 0.225, 0.075, lam("vocPadlock", () => ({ color: "#2A2A2A" })));
    lock.position.set(0, 0.5, 0.285); chest.add(lock);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.026, 8, 12, Math.PI), lam("vocShackle", () => ({ color: "#8A8A8A" })));
    shackle.position.set(0, 0.615, 0.285); chest.add(shackle);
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
    // Round 1f: the counter read as a floating brown billboard (S14 QA).
    // Two wooden posts (x +-0.7, y 0..1.5) under the board's bottom edge
    // (y 1.5), so it reads as a standing signboard, not a floating card.
    // Round 1g: the posts were ANONYMOUS and UNGATED (only the board was
    // gated), so they leaked into S15/S17/S19 and covered text/digits
    // (test 1f: "DAGANG"/"MENJAJAH?" A's, "1652" 5, "1752" 2). They are
    // now stored in this.counterPosts and gated to S14 only in update().
    for (const px of [-0.7, 0.7]) {
      const post = box(0.09, 1.5, 0.09, lam("vocCounterPost", () => ({ color: "#4A3220", map: planksHD() })));
      post.position.set(px, 0.75, 0); g.add(post); this.counterPosts.push(post);
    }
    // S15 three panels: scales / padlock / sealed map (wiped in update).
    // Batch 1b: dari lebar 2.2 (panelMap 2.6) ke 1.5 (panelMap 1.7)
    // supaya teks muat dalam lebar terlihat di z 3.5/fov 48 (sekitar 1.75).
    // Round 1c: panel bukan lagi kartu teks polos; tiap panel membawa
    // GAMBAR (timbangan emas, gembok kuningan besar, peta + segel lilin
    // VOC merah) dari assets.ts, kata di bawah gambar.
    this.panelScales = plane(1.5, 0.95, new THREE.MeshBasicMaterial({ map: panelScalesTex(), transparent: true }));
    this.panelScales.position.set(0, 1.1, 0); this.panelScales.layers.set(NOINK); g.add(this.panelScales);
    this.panelLock = plane(1.5, 0.95, new THREE.MeshBasicMaterial({ map: panelLockTex(), transparent: true }));
    this.panelLock.position.set(0, 1.1, 0); this.panelLock.layers.set(NOINK); g.add(this.panelLock);
    this.panelMap = plane(1.7, 1.06, new THREE.MeshLambertMaterial({ map: panelMapTex() }));
    this.panelMap.position.set(0, 1.1, 0); this.panelMap.layers.set(NOINK); g.add(this.panelMap);
    // Round 1f (FASE 2): S15/S19 in-scene staging. The panels floated
    // over an empty sea; now they stand on a wooden EASEL on a wooden
    // DOCK over the sea, with real physical props at the base, so the
    // card reads as a presentation in a real place, not a floating card.
    // The panels lean back slightly (rotation.x -0.08) onto the easel's
    // back strut. Gated per shot in update() (stage15 visible only S15,
    // stage19 only S19).
    this.panelScales.rotation.x = -0.08; this.panelLock.rotation.x = -0.08; this.panelMap.rotation.x = -0.08;
    // Round 1g: base props moved INSIDE the frame (test 1f: chest15 left
    // edge clipped at -1.125 vs half-width 0.789, sack15b right edge
    // 1.23 vs 0.901; scale19 left pan clipped, cannon19 muzzle clipped).
    // Probe proj_1g_verify.py: chest -0.42 -> 3.9..40.9%L, sacks
    // 70.4..95.9%L; scale -0.70 -> 2.8..33.0%L, cannon 0.60 ->
    // 59.9..95.1%L at the locked mids. Tops stay below the card bottom
    // edge (y 0.475): scale 0.43, cannon 0.43.
    const stage15 = new THREE.Group();
    const dock15 = makeDockStage(2.6, 1.8); stage15.add(dock15.g);
    const easel15 = makeEasel(1.5, 0.95); stage15.add(easel15.g);
    const chest15 = makeChest3D(0.55, 0.4); chest15.g.position.set(-0.42, 0, 0.35); stage15.add(chest15.g);
    const sack15a = makeSack(0.2); sack15a.g.position.set(0.52, 0, 0.4); stage15.add(sack15a.g);
    const sack15b = makeSack(0.18); sack15b.g.position.set(0.65, 0, -0.1); stage15.add(sack15b.g);
    this.stage15 = stage15; g.add(stage15);
    const stage19 = new THREE.Group();
    const dock19 = makeDockStage(3.0, 1.8); stage19.add(dock19.g);
    const easel19 = makeEasel(2.0, 1.25); stage19.add(easel19.g);
    const scale19 = makeScale3D(); scale19.g.position.set(-0.7, 0, 0.35); stage19.add(scale19.g);
    const cannon19 = makeCannon3D(); cannon19.g.position.set(0.6, 0, 0.35); stage19.add(cannon19.g);
    this.stage19 = stage19; g.add(stage19);
    // S16 Nusantara map + small VOC forts (posed in update, muncul satu
    // per satu). Round 1c: peta dulu terhampar datar di tanah (y 0.12),
    // dari kamera rendah (y 1.1) terbaca sebagai garis tipis. Sekarang
    // peta disandarkan di meja (miring 0.5 rad, y 1.05) supaya menghadap
    // kamera; benteng kecil dihitung ulang di atas permukaan miring.
    // Round 1d (anatomy: meja + peta sebagai benda berlapis, re-stage):
    // meja DINAIKKAN (top y 0.45 -> 0.75, kaki 0.75) dan peta ikut naik
    // (tengah y 1.05 -> 1.38) supaya MALUKU (sudut kiri-bawah peta,
    // y 0.89) jatuh di 66% dari atas frame, BEBAS dari zona subtitle
    // (72% dari atas, y ~0.59 di kedalaman peta); tepi bawah peta
    // (0.79) bersandar persis di atas meja (0.80). Marker hitam kotak
    // diganti MINI-FORT (alas batu + menara + atap kerucut merah +
    // bendera mungil) yang berdiri DI ATAS pulau, bukan menutupi label:
    // marker 1 pindah ke tepi kanan pulau Eropa (label EROPA bebas),
    // marker 4 pindah ke pulau Maluku (label MALUKU bebas). Pin kuningan
    // di 4 sudut peta + penggaris kuningan di tepi depan meja.
    const mapTable = new THREE.Group();
    const mapTop = box(2.4, 0.1, 1.2, lam("vocMapTable", () => ({ color: "#4A3220", map: planksHD() })));
    mapTop.position.set(0, 0.75, 2.4); mapTable.add(mapTop);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const leg = box(0.09, 0.75, 0.09, lam("vocMapTableLeg", () => ({ color: "#3A2A1A" })));
      leg.position.set(sx * 1.05, 0.375, 2.4 + sz * 0.5); mapTable.add(leg);
    });
    const ruler = box(1.6, 0.025, 0.09, lam("vocMapRuler", () => ({ color: "#C9A227" })));
    ruler.position.set(0, 0.81, 2.92); mapTable.add(ruler);
    this.mapTable = mapTable; g.add(mapTable);
    this.nusantaraMap = plane(2.2, 1.35, new THREE.MeshLambertMaterial({ map: mapTex() }));
    this.nusantaraMap.rotation.x = -0.5; this.nusantaraMap.rotation.z = 0.1;
    this.nusantaraMap.position.set(0, 1.38, 2.4); this.nusantaraMap.layers.set(NOINK); g.add(this.nusantaraMap);
    // Brass corner pins on the map (offset a hair along the map normal
    // (0, 0.878, 0.479) so they sit ON the tilted plane, never sunk in).
    const pinMat = lam("vocMapPin", () => ({ color: "#C9A227" }));
    [[-1.03, 1.95, 2.10], [1.03, 1.84, 2.10], [-1.03, 0.81, 2.70], [1.03, 0.70, 2.70]].forEach(([x, y, z]) => {
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), pinMat);
      pin.position.set(x, y + 0.018, z + 0.01); g.add(pin);
    });
    // Marker positions: 1c world coords shifted +0.33 in y for the
    // raised map, EXCEPT marker 1 (moved to the Europe island's right
    // edge, clear of the EROPA label) and marker 4 (moved onto the
    // Maluku island, clear of the MALUKU label). Each is a mini-fort
    // group (base + tower + red cone roof + tiny flag), not a black box.
    const markerSpots: [number, number, number][] = [[-0.45, 1.75, 2.31], [-0.2, 1.03, 2.69], [0.4, 1.56, 2.4], [0.55, 1.07, 2.48]];
    markerSpots.forEach(([x, y, z]) => {
      const mk = new THREE.Group();
      const base = box(0.14, 0.07, 0.14, lam("vocMiniFortBase", () => ({ color: "#8A7A5A" })));
      base.position.set(0, 0.035, 0); mk.add(base);
      const tower = cyl(0.045, 0.05, 0.11, lam("vocMiniFortTower", () => ({ color: "#7A6A4A" })), 8);
      tower.position.set(0, 0.125, 0); mk.add(tower);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.07, 8), lam("vocMiniFortRoof", () => ({ color: "#A02820" })));
      roof.position.set(0, 0.215, 0); roof.castShadow = true; mk.add(roof);
      const miniPole = cyl(0.005, 0.005, 0.09, lam("vocMiniFortPole", () => ({ color: "#3A2A1A" })), 6);
      miniPole.position.set(0.01, 0.24, 0); mk.add(miniPole);
      const miniFlag = plane(0.07, 0.045, new THREE.MeshBasicMaterial({ map: flagTex(), side: THREE.DoubleSide }));
      miniFlag.position.set(0.045, 0.26, 0); miniFlag.layers.set(NOINK); mk.add(miniFlag);
      mk.position.set(x, y, z); mk.rotation.x = -0.5; this.fortMarkers.push(mk); g.add(mk);
    });
    // S16 cannon smoke puff (posed in update)
    this.cannonPuff = plane(1.6, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), transparent: true, opacity: 0, depthWrite: false }));
    this.cannonPuff.position.set(0, 2.4, -3); this.cannonPuff.layers.set(NOINK); g.add(this.cannonPuff);
    // S17 timeline + 1799. Batch 1b: dari 5.0x1.25 di y 1.0 ke 3.6x0.9
    // di y 0.7 supaya "1602" dan "1799" di kedua ujung masuk frame.
    // Round 1e: raised (y 0.7 -> 1.6) and narrowed (3.6x0.9 -> 3.2x0.8,
    // same 4:1 aspect) so the years sit ABOVE the ship's sails
    // (digits y 1.2-1.44 vs sails top ~1.04) and "1799" is fully in
    // frame (ribbon spans x -1.7..1.5 vs visible half-width 1.92).
    const timeline = plane(3.2, 0.8, new THREE.MeshBasicMaterial({ map: timelineTex(), transparent: true }));
    timeline.position.set(-0.1, 1.6, 0); timeline.layers.set(NOINK); this.timelinePlane = timeline; g.add(timeline);
    // S18 "1800" plaque + standing stamp. Round 1e, CHANGE OF APPROACH
    // (round 4 for S18): the old stamp carried the "1800" ON its own
    // plate, and its handle (rising from the plate centre, held by the
    // pejabat) covered the middle digits: "18[handle]0". The "1800"
    // is now a SEPARATE plaque standing on the desk (left, behind the
    // pejabat's document), and the stamp is a PLAIN standing stamp
    // (no text) on the bare desk front-right. Nothing is ever in front
    // of the plaque. Geometry trace (SCORES.md): plaque 0.75x0.42 at
    // (-0.45, 1.10, -0.35), rotation.x -0.12, spans y 0.89..1.31, x
    // -0.825..-0.075; pejabat chin 1.20, so the plaque top (1.31) is
    // above the chin but the plaque is LEFT of the pejabat (x -0.15),
    // so it never covers the face. Stamp at (0.6, 0.87, 0.35), base r
    // 0.16, handle to y 1.10, clear of all three documents.
    const plaqueGroup = new THREE.Group();
    const plaque = plane(0.75, 0.42, new THREE.MeshBasicMaterial({ map: textPlate("vocPlaque1800", "1800", "#E8DCC0", "#7A1A1A", 150), transparent: true }));
    plaque.layers.set(NOINK); plaqueGroup.add(plaque);
    const plaqueStrut = box(0.05, 0.35, 0.04, lam("vocPlaqueStrut", () => ({ color: "#4A3220" })));
    plaqueStrut.position.set(0, -0.12, -0.06); plaqueGroup.add(plaqueStrut);
    plaqueGroup.position.set(-0.45, 1.1, -0.35); plaqueGroup.rotation.x = -0.12; g.add(plaqueGroup);
    this.plaque1800 = plaqueGroup;
    const stampGroup = new THREE.Group();
    const stampBase = cyl(0.16, 0.16, 0.04, lam("vocStampBase", () => ({ color: "#A02820" })), 20);
    stampBase.position.y = 0.02; stampGroup.add(stampBase);
    const stampCollar = cyl(0.06, 0.06, 0.03, lam("vocStampCollar", () => ({ color: "#C9A227" })), 12);
    stampCollar.position.y = 0.055; stampGroup.add(stampCollar);
    const stampHandle = cyl(0.04, 0.05, 0.14, lam("vocStampHandle", () => ({ color: "#6B4A2A" })), 12);
    stampHandle.position.y = 0.14; stampGroup.add(stampHandle);
    const stampCap = cyl(0.05, 0.05, 0.02, lam("vocStampCap", () => ({ color: "#C9A227" })), 12);
    stampCap.position.y = 0.22; stampGroup.add(stampCap);
    stampGroup.position.set(0.75, 0.87, 0.1); g.add(stampGroup);
    this.stamp = stampGroup;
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
   *  sits at the per-shot screen spot (SUN_SPOT table, round 1c: the sun
   *  is never the same big white disc in every day shot). Cached per shot. */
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
    const spot = SUN_SPOT[id] ?? { x: 0.52, y: 0.74 };
    v = fwd.clone().addScaledVector(right, spot.x * th * (1080 / 1920)).addScaledVector(up, spot.y * th).normalize();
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
    // ---- three.quarks dust (dust.ts): deterministic courtyard motes in
    // S08/S16/S18 + golden spice dust above the S08 treaty table.
    // Re-seeds, restarts and re-simulates 0 -> f on every call, so it
    // is idempotent no matter how often update() runs for one frame.
    this.dust.update(id, f, scene);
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
    // ---- sky, fog, sun halo, clouds ----
    this.skyMat.map = this.skyTex[phase];
    this.sky.position.copy(cam.position);
    scene.fog = this.fog; this.fog.color.set(L.fog); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    // Round 1c: sun halo (core + 2 glow halos, pulsing) at the per-shot
    // SUN_SPOT position/scale/colour. Grey shots get a small pale dim
    // sun behind the clouds (opacity 0.5), never the big white disc.
    {
      const spot = SUN_SPOT[id] ?? { x: 0.52, y: 0.74, s: 40, c: "#FFE8B0", o: 1 };
      const dir = this.discDirFor(id, s);
      this.sunHalo.g.position.copy(cam.position).addScaledVector(dir, 300);
      this.sunHalo.set(spot.s, spot.c, spot.o);
      this.sunHalo.update(t);
    }
    // Round 1e: the six background clouds are now makeCloud3D instances
    // (constructor); they drift +x and wrap on their own asset update,
    // so there is no per-frame cloud-plane update here any more.
    // ---- sea scroll (waves roll from the first second) ----
    this.seaTex.offset.x = (t * 0.008) % 1; this.seaTex.offset.y = (t * 0.005) % 1;
    // ---- flags wave, sails billow, asset motion (leaves, clouds, smoke,
    // grass, birds all animate inside their own asset update) ----
    const pulse = beatPulse(t);
    this.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 2.2 + i * 1.3) * 0.22; });
    this.sails.forEach((sa, i) => { const k = 1 + 0.06 * Math.sin(t * 1.8 + i); sa.scale.set(k, 1, 1); });
    this.assetUpdates.forEach((fn) => fn(t));
    // ---- sky life (volumetric clouds, distant islands, birds): only the
    // wide sea/sky shots, never the close-ups or fort interiors.
    // Round 1e: id 15 added (the panels shot had an empty sky).
    this.skyLife.visible = id === 2 || id === 3 || id === 5 || id === 6 || id === 7 || id === 13 || id === 15 || id === 17 || id === 19 || id === 21;
    // Round 1g: the S15/S19 card shots have a big empty sky band above
    // the panel (clouds at y 12-17 project to ~5-10%T, sun ~20%T, panel
    // top ~38%T). Lower ALL 9 drifting clouds by 4 for these two shots
    // only (probe: 3 clouds land in-frame at 16-19%T in S15 at mid);
    // every other shot keeps base Y. The drift update only touches x,
    // so setting y here every frame is safe.
    const lowClouds = id === 15 || id === 19;
    this.cloudGroups.forEach((c) => { c.g.position.y = c.baseY + (lowClouds ? -4 : 0); });
    // Round 1e: foreground waves (foam streaks) in the sea shots and
    // the two card shots (S15/S19), drifting slowly so the sea moves
    // from the first second.
    // Round 1f: id 13 REMOVED. S13 is a LAND shot (Banda village); the
    // streaks at z 2.5-5 sat on the green field and read as waves on
    // land (S13 QA). fgWaves is now sea shots only.
    this.fgWaves.visible = id === 2 || id === 3 || id === 5 || id === 6 || id === 7 || id === 15 || id === 17 || id === 19 || id === 21;
    this.fgWaves.children.forEach((m, i) => { m.position.x = (m.userData.bx as number) + Math.sin(t * 0.4 + i * 1.3) * 0.15; });
    // ---- environment gating ----
    this.maluku.visible = id === 1 || id === 4 || id === 11 || id === 12 || id === 20;
    // Round 1c: id 17 ditambahkan. Dulu laut.visible tidak memuat 17,
    // jadi seluruh grup laut (termasuk kapal utama S17) tersembunyi dan
    // kapal tidak ada sama sekali di locked mid f1797.
    this.laut.visible = id === 2 || id === 3 || id === 5 || id === 6 || id === 7 || id === 10 || id === 13 || id === 17 || id === 21;
    this.benteng.visible = id === 8 || id === 9 || id === 10 || id === 16 || id === 18;
    this.banda.visible = id === 13 || id === 14;
    // Round 1g: ground patch discs only in S14 (S13 is the wide fleet
    // shot; the discs are a close-field device for the counter shot).
    this.s14Patches.visible = id === 14;
    this.props.visible = true;
    // ---- fort occluders (round 1c, geometry traces in SCORES.md) ----
    // Batch 1b hid only the south wall; the GATE (1.4 x 1.6 x 0.3 dark
    // brown box at (0, 0.8, 3.1)) stayed dead centre in the S08/S16
    // sightline and kept covering both frames. The gate is now hidden
    // for S08/S16/S18, and the south wall for S08/S10/S16/S18.
    this.fort.southWall.visible = !(id === 8 || id === 10 || id === 16 || id === 18);
    this.fort.gate.visible = !(id === 8 || id === 16 || id === 18);
    // Batch 1b: seluruh benteng disembunyikan di S10 (dinding utaranya
    // menutupi badan rumah kota; yang tampil kota + benteng baru kecil).
    this.fort.g.visible = id !== 10;
    // Fort pole + flag: visible ONLY in S16 (the flag above the map is
    // part of that beat). In S08/S09/S18 the pole at (0, 3.2, 0) sat
    // dead centre behind the subject (S09: through the pejabat's
    // forehead; S08/S16: through the frame centre). Round 1d moved the
    // pole to x 1.0 (right third) and the flag to x 1.55, so in S16 it
    // stands clear of the map centre. The S18 VOC-to-Dutch swap is
    // carried by the desk flags, not the fort pole, so the big dutch
    // flag on the pole is never shown.
    this.fort.pole.visible = id === 16;
    this.fort.flag.visible = id === 16;
    this.dutchFlag.visible = false;
    // Round 1d: VOC banners on the north wall break the flat tan wall
    // band in S08 (both) and S16 (left only; the right third is the
    // flag pole there).
    this.bannerL.visible = id === 8 || id === 16;
    this.bannerR.visible = id === 8;
    // Batch 1b: tiang + bendera VOC Maluku hanya di S04 (di shot lain
    // hanya selipan di pojok). Meriam ENV_LAUT hanya di S02.
    this.flagPole.visible = id === 4; this.vocFlagPole.visible = id === 4;
    this.lautCannon.visible = id === 2; this.lautCannonCarriage.visible = id === 2;
    this.dockS02.visible = id === 2;
    this.s02FlagPole.visible = id === 2; this.s02Flag.visible = id === 2;
    // Round 1c: dermaga kayu hanya di S05 (dulu bocor ke semua shot
    // laut; di S21 terbaca sebagai pita cokelat menutupi kapal jauh,
    // di S03 sebagai meja di belakang peta).
    this.pierGroup.visible = id === 5;
    // Batch 1b: foreground dermaga S02/S05, papan 17x di peta S03,
    // karung rempah foreground S11, meja + tiang bendera meja S18.
    this.fgPier.visible = id === 2; this.fgPierS05.visible = id === 5;
    this.map17x.visible = id === 3; this.spiceSacks.visible = id === 11;
    this.deskGroup.visible = id === 8 || id === 18;
    // Round 1f (FASE 3): the whole desk group moves back z -0.25 in S18
    // only (desk front z 0.52 -> 0.27), shrinking the dark desk front in
    // the frame. S08 keeps the desk at z 0 (its camera is different and
    // the desk reads well there). The plaque (z -0.35) stays on the desk
    // after the move (desk now spans z -0.85..0.35); the stamp was moved
    // to z 0.1 in buildProps so it also stays fully on the desk top.
    this.deskGroup.position.z = id === 18 ? -0.25 : 0;
    this.deskPole.visible = id === 18;
    this.deskFlagVoc.visible = id === 18 && stampPhase(f) <= 0.5;
    this.deskFlagDutch.visible = id === 18 && stampPhase(f) > 0.5;
    // Round 1f (FASE 2): the dock+easel staging is visible only in its
    // own shot (stage15 in S15, stage19 in S19).
    this.stage15.visible = id === 15;
    this.stage19.visible = id === 19;
    // Round 1c: meja rempah hanya S01/S11 (dulu bocor ke S04/S20);
    // meja dagang hanya S04; rumput foreground S01/S04/S20; foreground
    // kota hanya S10; meja peta hanya S16.
    this.spiceTable.visible = id === 1 || id === 11;
    this.tradeTable.visible = id === 4;
    this.fgGrass.visible = id === 1 || id === 4 || id === 11 || id === 12 || id === 20;
    this.fgTown.visible = id === 10;
    this.mapTable.visible = id === 16;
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
      // Round 1c: fluyt rebuild (lambung melengkung, layar menggembung)
      // pada skala 0.8, maju ke z 0.5, peta di z -2: kapal tidak lagi
      // menutupi peta, keduanya terbaca.
      this.mainShip.g.visible = true;
      this.mainShip.g.position.set(-2.5 + 4 * glide(u), bob(0), 0.5);
      this.mainShip.g.rotation.z = Math.sin(t * 1.2) * 0.02;
      this.mainShip.g.scale.setScalar(0.8);
    } else if (id === 5) {
      // Batch 1b: empat kapal dirapatkan (x -1.8..1.9, z berjenjang)
      // dan diperbesar (skala 1.3) supaya terbaca sebagai kapal layar,
      // bukan peti; bendera VOC (kapal Belanda yang datang).
      // Round 1c: x dirapatkan sedikit (-1.6..1.6) supaya kapal keempat
      // tidak terpotong di tepi kanan frame.
      // Round 1e: the four ships overlapped (scale 1.3, sails 0.94 wide
      // vs gaps 0.9-1.2). Spread out (xs -2.0..1.9, gaps 1.3) and
      // shrunk to 1.15 (sails 0.83 wide), so each ship reads alone.
      this.smallShips.slice(0, 4).forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1.15); setFlag(sh, flagTex());
        const xs = [-2.0, -0.7, 0.6, 1.9], zs = [-1.0, -1.6, -2.2, -2.8];
        sh.g.position.set(xs[i], bob(i), zs[i]);
      });
    } else if (id === 6) {
      // Batch 1b: enam kapal dirapatkan ke x -2.6..2.6 (dulu -5..5,
      // sebagian besar di luar frustum) dan diperbesar (skala 1.3);
      // tiap kapal berbendera kotanya sendiri, bukan semua VOC.
      // Round 1c: x -2.2..2.2 (kapal keenam dulu terpotong di tepi
      // kanan) + kamera ditarik mundur (story.ts CAMS[6]).
      // Round 1e: the six ships merged into a continuous white sail
      // wall (scale 1.3, spacing 0.88 vs sails 0.94 wide, and only 1 m
      // of depth stagger). Spread to 0.96 spacing, shrunk to 1.15
      // (sails 0.83 wide), and staggered 2.2 m in depth so the two
      // rows separate.
      this.smallShips.forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1.15); setFlag(sh, this.townFlags[i]);
        sh.g.position.set(-2.4 + i * 0.96 + glide(u) * 0.8, bob(i), -1 - (i % 2) * 2.2);
      });
    } else if (id === 7) {
      // Batch 1b: kapal besar dikecilkan (skala grup 0.8, dulu 1.15)
      // supaya bentuk kapal + layar + bendera terbaca penuh, bukan
      // hanya tiang dan lambung raksasa.
      // Round 1f: subtitle "puluh" STILL covered the hull bottom in 1e
      // (the 1e look-y change 1.35 -> 1.2 was not enough). Projection
      // probe (proj_1f.py, option C): ship z 0 -> -2.0, scale 0.8 ->
      // 0.68, look y 1.2 -> 1.1 (story.ts) puts the hull bottom at 67.6%
      // from top, clear of the subtitle top edge (72%) by 4.4%, even
      // allowing the +-0.05 m ship bob. Seal centre stays at 36.7%.
      this.mainShip.g.visible = true;
      this.mainShip.g.position.set(0, bob(0), -2.0); this.mainShip.g.scale.setScalar(0.68);
    } else if (id === 10) {
      this.mainShip.g.visible = true; this.mainShip.g.position.set(-2, bob(0), -1);
      this.smallShips.slice(0, 2).forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1); setFlag(sh, flagTex());
        sh.g.position.set(1.1 + i * 1.1, bob(i + 2), -2);
      });
    } else if (id === 13) {
      // Round 1c: armada dipindah KE DEPAN desa (z 3.0 / 1.0 / -1.0,
      // dulu z -6/-8/-10 di BELAKANG rumah, jadi tertutup atap rumah
      // dari kamera rendah) + kamera ditarik mundur dan dinaikkan
      // (story.ts CAMS[13]) supaya 13 kapal terbaca mendekati Banda
      // dengan gunung di kiri dan desa di kanan.
      // Round 1e: the 13 ships (scale 0.85, rows 5/4/4 at z 3/1/-1)
      // merged into a sail wall. Now scale 0.7, rows 3/5/5 at z
      // 3.5/1.0/-1.5 with wider gaps (1.0/0.9/1.1 vs sails 0.5 wide),
      // so each ship reads alone and the rows separate in depth.
      // Round 1f: the 1e fleet still read as a dense wall of masts/sails
      // (S13 QA, hard to count 13). Rows spread further apart in depth
      // (z 4.0/1.0/-2.0), wider x gaps (1.2/1.0/1.2), row 1 staggered
      // +0.5 so the ships do not line up in columns, scale 0.7 -> 0.65.
      this.fleetShips.forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(0.65); setFlag(sh, flagTex());
        // Rows of 3 / 5 / 5 ships (13 total), in front of the village.
        const row = i < 3 ? 0 : i < 8 ? 1 : 2;
        const col = i < 3 ? i : i < 8 ? i - 3 : i - 8;
        const rowZ = [4.0, 1.0, -2.0][row];
        const rowXs = [
          [-1.2, 0, 1.2],
          [-1.5, -0.5, 0.5, 1.5, 2.5],
          [-2.4, -1.2, 0, 1.2, 2.4],
        ];
        sh.g.position.set(rowXs[row][col] + (glide(u) - 0.5) * 1.5, bob(i), rowZ);
      });
    } else if (id === 17) {
      // Batch 1b: kapal maju ke z 2.0 (dulu z 0, sama dengan pita garis
      // waktu, jadi tersembunyi di balik pita). Kapal kini di depan
      // pita dan terbaca saat berlayar lalu tenggelam.
      // Round 1c: laut.visible kini memuat 17 (dulu kapal tidak ada
      // sama sekali); skala 0.7 supaya tiang + bendera muat di frame.
      // Round 1e: the ship (scale 0.7, z 2.0, mid x 0) sailed dead
      // centre in front of the timeline, its sails covering 1702/1752
      // and "1799" cut at the right edge. Now scale 0.65, path z 0.8
      // (behind the raised timeline), mid x -1.2 (left of centre), so
      // the ship sails BELOW the ribbon and the years sit above the
      // sails (digits y 1.2-1.44 vs sails top ~1.04). The timeline is
      // raised in buildProps (y 0.7 -> 1.6).
      // Round 1g: the ship sails BEHIND the timeline board (z 0.8 ->
      // -1.5, scale 0.65 -> 0.75) so the masts hide behind the opaque
      // board instead of crossing the digits. Mast tops at scale 0.75:
      // main 1.775, fore 1.55, mizzen 1.40 (all inside the board span
      // y 1.2..2.0, x -1.7..1.5); lower sails top 1.02 stays below the
      // board bottom edge (1.2), hull + lower sails visible below the
      // board. Probe proj_1g_verify.py: all 3 mast tops project INSIDE
      // the board quad at mid u=0.5, and outside the board span (no
      // digit there) at u=0/1 when the ship enters/exits off-frame.
      // Trade, noted honestly: the VOC flag + red pennant (local y
      // 2.32 -> world 1.74) sit behind the board and are hidden; the
      // ship reads by hull + lower sails under the ribbon.
      this.mainShip.g.visible = true;
      const sink = Math.max(0, u - 0.7) / 0.3;
      this.mainShip.g.position.set(-6.2 + 10 * u, bob(0) - sink * 1.2, -1.5);
      this.mainShip.g.rotation.z = sink * 0.5;
      this.mainShip.g.scale.setScalar(0.75);
    } else if (id === 21) {
      // Round 1e: the far ship (scale 0.8 at (-2, -8)) was a speck at
      // the left edge. Brought closer (-1.2, -5.5) and enlarged to
      // scale 1.0 so it reads as a ship, not a dot.
      // Round 1f: still small at the left edge in 1e (S21 QA). Enlarged
      // to 1.25 and moved to (-0.9, -4.8), so it is bigger and more
      // central in the frame.
      this.farShip.g.visible = true; this.farShip.g.position.set(-0.9, bob(0), -4.8);
      this.farShip.g.scale.setScalar(1.25);
    }
    if (id !== 7 && id !== 3 && id !== 17) this.mainShip.g.scale.setScalar(1);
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
    if (id === 2) {
      // Fix spanduk S02 (2026-12-09, wowo: "Perbaiki spanduk dulu"):
      // crossfade bersih. Dulu hanya menjajahPlane yang di-fade-in
      // (opacity smooth((u - 0.5) * 2)) sementara dagangPlane tetap
      // opacity 1.0 di posisi yang sama, jadi f160-f177 jadi
      // double-exposure "DAGAJAH?" yang tidak terbaca. Sekarang
      // dagangPlane fade-out dengan jendela yang sama persis, jadi di
      // tengah transisi keduanya setengah transparan dan di akhir
      // hanya MENJAJAH? yang tersisa.
      const flip = smooth((u - 0.5) * 2);
      (this.dagangPlane.material as THREE.MeshBasicMaterial).opacity = 1 - flip;
      (this.menjajahPlane.material as THREE.MeshBasicMaterial).opacity = flip;
    }
    this.seal.visible = id === 7;
    if (id === 7) {
      const k = 0.6 + 0.4 * sealPhase(f);
      this.seal.scale.set(k, k, 1);
      (this.seal.material as THREE.MeshBasicMaterial).opacity = sealPhase(f);
    }
    this.counterPlane.visible = id === 14;
    // Round 1g: the posts are gated WITH the board (they were ungated
    // and leaked into S15/S17/S19, covering text/digits in test 1f).
    this.counterPosts.forEach((p) => { p.visible = id === 14; });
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
    this.plaque1800.visible = id === 18;
    // Round 1e: the stamp is now a PLAIN standing stamp on the desk
    // (0.6, 0.87, 0.35), NOT in the hand; the "1800" is a separate
    // plaque (built above). The stamp presses down 0.02 at full
    // stampPhase (a small press onto the desk, then it stays). The
    // pejabat's raised hand (hold (330,470), world (-0.085, 1.09,
    // -0.4)) is now empty and reads as gesturing toward the plaque.
    if (id === 18) this.stamp.position.set(0.6, 0.87 - stampPhase(f) * 0.02, 0.35);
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
