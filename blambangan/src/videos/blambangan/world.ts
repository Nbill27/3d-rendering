// The BLAMBANGAN world as one three.js scene: the east tip of Java
// (map of Java, the Hindu court with candi bentar, the Panarukan fort,
// the Alas Purwo forest, the Puputan Bayu battlefield, the empty
// Banyuwangi village with the 80.000-to-8.000 counter, the 1478-1771
// timeline, the Banyuwangi beach end card). All from code (boxGeometry,
// cylinders, cones, planes, canvas-painted textures). NO GLB props
// anywhere. update(id, f, camera) poses everything for shot `id` at
// frame f (pure function of id + f).
// 24-shot board 2026-12-09 (story.ts). The people are staged by
// cast.ts (stage()), never built here. Deterministic seeded layout
// (seed 20261210 from story.ts). The waves scroll, the flags wave, the
// sails billow, the clouds drift, the forest sways, the ships bob.
// Fixed landmarks (story.ts): every environment is its own group at the
// origin, gated visible per shot in update(). The sea, sky and clouds are
// the shared backdrop of every shot, so no shot is ever a flat empty frame.
//
// Environment assets live in assets.ts (fluyt ship, nutmeg tree, village
// house, volumetric cloud, volcano, spice piles, grass tufts, birds,
// distant islands, sun halo, trade table, coin stacks, capsized boat).
// This file only places them per shot. Blambangan adds two local builders
// below (makeCandiBentar, makeForestTree) for the court gate and the
// Alas Purwo forest.
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex, water, grassHD, cobbleHD, rep, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Dust } from "./dust";
import { FPS, SHOTS, camAt, focusAt, counterPhase, clashPhase, glide } from "./story";
import {
  makeFluytShip,
  makeNutmegTree,
  makeVillageHouse,
  makeCloud3D,
  makeVolcano,
  makeGrassTuft,
  makeBirds,
  makeDistantIsland,
  makeSunHalo,
  makeTradeTable,
  makeCapsizedBoat,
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
const flagTex = () => ctex("blamFlag", 256, 160, (g) => {
  g.fillStyle = "#E86A20"; g.fillRect(0, 0, 256, 54);
  g.fillStyle = "#F2EEE2"; g.fillRect(0, 54, 256, 52);
  g.fillStyle = "#2A4A7A"; g.fillRect(0, 106, 256, 54);
  g.fillStyle = "#1A2433"; g.font = "800 56px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("VOC", 128, 92);
});
// Blambangan banner: dark red cloth with a gold sun (the Hindu court's
// banner, drawn from code, no real historical flag is claimed).
const bannerTex = () => ctex("blamBanner", 256, 320, (g) => {
  g.fillStyle = "#7A2A2A"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#C9A227"; g.beginPath(); g.arc(128, 120, 52, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#C9A227"; g.lineWidth = 8;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 62, 120 + Math.sin(a) * 62);
    g.lineTo(128 + Math.cos(a) * 84, 120 + Math.sin(a) * 84); g.stroke();
  }
  g.fillStyle = "#F2EEE2"; g.font = "800 40px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("BLAMBANGAN", 128, 260);
});
// Old paper map of Java: parchment, the long island shape, the east tip
// in gold (Blambangan), the west in green, a compass rose.
const javaMapTex = () => ctex("blamJavaMap", 1024, 640, (g) => {
  g.fillStyle = "#E8DCC0"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#7A9A6A";
  g.beginPath(); g.ellipse(512, 320, 420, 110, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#8A7A5A"; g.lineWidth = 4; g.stroke();
  g.fillStyle = "#C9A227";
  g.beginPath(); g.ellipse(860, 320, 90, 80, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#1A2433"; g.font = "800 44px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("JAWA", 512, 600);
  g.fillStyle = "#7A2A2A"; g.font = "800 36px Poppins, sans-serif";
  g.fillText("BLAMBANGAN", 860, 200);
  g.strokeStyle = "#1A2433"; g.lineWidth = 3;
  g.beginPath(); g.arc(512, 320, 46, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(512, 274); g.lineTo(512, 366); g.moveTo(466, 320); g.lineTo(558, 320); g.stroke();
});
// Generic big text plate: dark textured background, one line of text.
// Font auto-fits to the canvas width (measureText, shrink until it fits
// with 20 px margin each side); VOC batch 1 lesson: text like
// "MENJAJAH?" (9 letters) overflowed a 512 px canvas and was cut at the
// texture edge, not just the frustum.
const textPlate = (key: string, text: string, fg: string, bg: string, size = 150) => ctex(key, 512, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 40; i++) { g.fillRect((i * 97) % 512, (i * 61) % 256, 30, 18); }
  g.fillStyle = fg; g.textAlign = "center";
  let fs = size;
  g.font = `800 ${fs}px Poppins, sans-serif`;
  while (fs > 40 && g.measureText(text).width > 472) { fs -= 4; g.font = `800 ${fs}px Poppins, sans-serif`; }
  g.fillText(text, 256, 165);
});
// Soft disc texture for foam streaks and the clash dust puff.
const softDiscTex = () => ctex("blamSoftDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

// Sun halo spot per shot (x, y = screen position 0..1, s = size, c = colour, o = opacity).
const SUN_SPOT: Record<number, { x: number; y: number; s: number; c: string; o: number }> = {
  1: { x: 0.75, y: 0.7, s: 26, c: "#FFD890", o: 1 },
  2: { x: -0.45, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  3: { x: -0.3, y: 0.75, s: 24, c: "#FFE0A0", o: 1 },
  4: { x: 0.6, y: 0.55, s: 26, c: "#FFC870", o: 1 },
  5: { x: -0.35, y: 0.55, s: 60, c: "#FFB060", o: 1 },
  6: { x: 0.15, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  7: { x: -0.5, y: 0.7, s: 24, c: "#FFE8B0", o: 1 },
  8: { x: -0.5, y: 0.7, s: 24, c: "#D8D8D8", o: 0.5 },
  9: { x: 0.45, y: 0.75, s: 24, c: "#D8D8D8", o: 0.5 },
  10: { x: -0.55, y: 0.5, s: 75, c: "#FF9040", o: 1 },
  11: { x: -0.35, y: 0.72, s: 26, c: "#FFD890", o: 1 },
  12: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  13: { x: 0.2, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  14: { x: -0.3, y: 0.65, s: 24, c: "#FFE0A0", o: 1 },
  15: { x: 0.6, y: 0.55, s: 18, c: "#D8D8D8", o: 0.5 },
  16: { x: -0.45, y: 0.75, s: 22, c: "#D8D8D8", o: 0.5 },
  17: { x: 0.55, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  18: { x: 0.1, y: 0.7, s: 22, c: "#D8D8D8", o: 0.5 },
  19: { x: 0.5, y: 0.6, s: 16, c: "#D8D8D8", o: 0.5 },
  20: { x: -0.55, y: 0.6, s: 26, c: "#FFD890", o: 1 },
  21: { x: -0.5, y: 0.55, s: 70, c: "#FF9040", o: 1 },
  22: { x: 0.55, y: 0.6, s: 80, c: "#FF8030", o: 1 },
  23: { x: -0.4, y: 0.7, s: 26, c: "#FFE0A0", o: 1 },
  24: { x: -0.5, y: 0.55, s: 70, c: "#FF9040", o: 1 },
};

// ---------------- builders ----------------
type Ship = { g: THREE.Group; flag: THREE.Mesh; sails: THREE.Mesh[] };

// Fort (copied from the VOC build): stone walls, corner towers, cannons
// on the north wall, gate in the south wall, flag pole at the right
// third (x 0.8) so it never splits the frame centre.
const makeFort = (): { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Mesh[]; southWall: THREE.Mesh; pole: THREE.Mesh; gate: THREE.Mesh } => {
  const g = new THREE.Group();
  const stone = lam("blamFortStone", () => ({ color: "#8A7A64" }));
  const dark = lam("blamFortDark", () => ({ color: "#5A4A3A" }));
  const walls: [number, number, number, number, number, number][] = [
    [0, 0.9, -3, 7, 1.8, 0.6], [0, 0.9, 3, 7, 1.8, 0.6], [-3.4, 0.9, 0, 0.6, 1.8, 6], [3.4, 0.9, 0, 0.6, 1.8, 6],
  ];
  let southWall!: THREE.Mesh;
  walls.forEach(([x, y, z, w, h, d], i) => { const m = box(w, h, d, stone); m.position.set(x, y, z); g.add(m); if (i === 1) southWall = m; });
  const towers: [number, number][] = [[-3.4, -3], [3.4, -3], [-3.4, 3], [3.4, 3]];
  towers.forEach(([x, z]) => { const t = cyl(0.7, 0.8, 2.6, stone, 10); t.position.set(x, 1.3, z); g.add(t); });
  const cannons: THREE.Mesh[] = [];
  [-2, 0, 2].forEach((x) => {
    const c = cyl(0.14, 0.18, 1.1, lam("blamCannon", () => ({ color: "#1A1A1A" })), 8);
    c.rotation.x = Math.PI / 2 - 0.25; c.position.set(x, 2.0, -3); g.add(c); cannons.push(c);
  });
  const gate = box(1.4, 1.6, 0.3, dark); gate.position.set(0, 0.8, 3.1); g.add(gate);
  const pole = cyl(0.05, 0.06, 3.4, lam("blamPole", () => ({ color: "#3A2A1A" })), 8);
  pole.position.set(0.8, 3.2, 0); g.add(pole);
  const flag = plane(1.0, 0.62, new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide }));
  flag.position.set(1.35, 4.5, 0); flag.layers.set(NOINK); g.add(flag);
  return { g, flag, cannons, southWall, pole, gate };
};

// Candi bentar (split gate) of the Blambangan court: two stepped stone
// towers facing each other, red-gold banners between them. Built from
// code; the shape follows the real Banyuwangi gate form (two mirrored
// stepped towers), not a copied photo.
const makeCandiBentar = (s = 1): { g: THREE.Group; banners: THREE.Mesh[] } => {
  const g = new THREE.Group();
  const stone = lam("blamCandiStone", () => ({ color: "#9A8A72" }));
  const stoneDark = lam("blamCandiDark", () => ({ color: "#6A5A44" }));
  const banners: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const tower = new THREE.Group();
    const base = box(1.0, 0.5, 0.9, stone); base.position.y = 0.25; tower.add(base);
    const mid = box(0.8, 0.7, 0.75, stone); mid.position.y = 0.85; tower.add(mid);
    const top = box(0.55, 0.6, 0.55, stoneDark); top.position.y = 1.5; tower.add(top);
    const cap = box(0.4, 0.25, 0.4, stone); cap.position.y = 1.92; tower.add(cap);
    tower.position.set(side * 1.3, 0, 0);
    tower.scale.setScalar(s);
    g.add(tower);
    const banner = plane(0.5, 1.4, new THREE.MeshLambertMaterial({ map: bannerTex(), side: THREE.DoubleSide }));
    banner.position.set(side * 0.7, 1.2, 0.1); banner.layers.set(NOINK);
    g.add(banner); banners.push(banner);
  });
  return { g, banners };
};

// Alas Purwo forest tree: a tall dark-green canopy on a straight trunk,
// distinct from the nutmeg tree (rounder, lighter). Deterministic per seed.
const makeForestTree = (seed: number, h = 4.5): Asset => {
  const g = new THREE.Group();
  const trunk = lam("blamTreeTrunk", () => ({ color: "#4A3426" }));
  const leaf = lam("blamTreeLeaf", () => ({ color: "#2E5A2A" }));
  const leaf2 = lam("blamTreeLeaf2", () => ({ color: "#3A6A32" }));
  const t = cyl(0.12, 0.2, h * 0.6, trunk, 8); t.position.y = h * 0.3; g.add(t);
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.32, 10, 8), leaf);
  c1.position.y = h * 0.72; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.22, 10, 8), leaf2);
  c2.position.set(0.3, h * 0.88, 0.1); c2.castShadow = true; g.add(c2);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.18, 10, 8), leaf);
  c3.position.set(-0.28, h * 0.85, -0.1); c3.castShadow = true; g.add(c3);
  const sway = (seed % 5) * 0.7;
  return { g, update: (tt: number) => { g.rotation.z = Math.sin(tt * 0.7 + sway) * 0.02; } };
};

// A war spear: straight wooden shaft + iron tip, stuck in the ground or
// held. The fight poses (people.ts "fight") point the right arm up; the
// spear is placed at that hand in update().
const makeSpear = (): THREE.Group => {
  const g = new THREE.Group();
  const shaft = cyl(0.03, 0.04, 2.2, lam("blamSpearWood", () => ({ color: "#6A4A2A" })), 6);
  shaft.position.y = 1.1; g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 6), lam("blamSpearIron", () => ({ color: "#8A8A8A" })));
  tip.position.y = 2.35; tip.castShadow = true; g.add(tip);
  return g;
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
  private peta: THREE.Group; private istana: THREE.Group; private benteng: THREE.Group;
  private hutan: THREE.Group; private medan: THREE.Group; private desa: THREE.Group;
  private timeline: THREE.Group; private pantai: THREE.Group; private pasar: THREE.Group;
  private props: THREE.Group;
  private skyLife: THREE.Group;
  private flags: THREE.Mesh[] = [];
  private sails: THREE.Mesh[] = [];
  private assetUpdates: ((t: number) => void)[] = [];
  private mainShip: Ship; private smallShips: Ship[] = []; private farShip: Ship;
  private fort!: { g: THREE.Group; flag: THREE.Mesh; cannons: THREE.Mesh[]; southWall: THREE.Mesh; pole: THREE.Mesh; gate: THREE.Mesh };
  private candi!: { g: THREE.Group; banners: THREE.Mesh[] };
  private candiSmall!: { g: THREE.Group; banners: THREE.Mesh[] };
  private dust = new Dust();
  private cloudGroups: { g: THREE.Group; baseY: number }[] = [];
  private counterCv!: HTMLCanvasElement; private counterTex!: THREE.CanvasTexture;
  private counterPlane!: THREE.Mesh; private lastCounter = -1;
  private counterPosts: THREE.Mesh[] = [];
  private clashPuff!: THREE.Mesh;
  private bigNumbers!: THREE.Mesh; private jawaLabel!: THREE.Mesh;
  private year1478!: THREE.Mesh; private year1771!: THREE.Mesh; private year300!: THREE.Mesh;
  private panarukanSign!: THREE.Mesh; private hari100!: THREE.Mesh;
  private puputanBanner!: THREE.Mesh; private qcard!: THREE.Mesh;
  private blamSign!: THREE.Mesh; private timelinePlane!: THREE.Mesh;
  private spears: THREE.Group[] = [];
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
      dawn: ctex("blamSky_dawn", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a6a98"); gr.addColorStop(0.55, "#7a90b8"); gr.addColorStop(0.8, "#e8b890"); gr.addColorStop(1, "#e8b890"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      day: ctex("blamSky_day", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a5480"); gr.addColorStop(0.55, "#5a7ab0"); gr.addColorStop(0.8, "#a8c0d8"); gr.addColorStop(1, "#e8d8b8"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      dusk: ctex("blamSky_dusk", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3458"); gr.addColorStop(0.55, "#5a4a78"); gr.addColorStop(0.8, "#d87858"); gr.addColorStop(1, "#f09048"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
      grey: ctex("blamSky_grey", 64, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#454e60"); gr.addColorStop(0.55, "#5f6a7e"); gr.addColorStop(0.8, "#8a94a4"); gr.addColorStop(1, "#9aa4b4"); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); }),
    };
    this.skyMat = new THREE.MeshBasicMaterial({ map: this.skyTex.day, side: THREE.BackSide, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 16, 12), this.skyMat);
    this.sky.layers.set(NOINK); R.add(this.sky);
    this.sunHalo = makeSunHalo();
    R.add(this.sunHalo.g);
    // ---- clouds (six volumetric 3D clouds, drifting +x) ----
    const skyClouds: [number, number, number, number, boolean][] = [
      [-30, 15, -34, 1.4, false], [-17, 13, -30, 1.0, false], [-4, 16, -36, 1.5, false],
      [9, 14, -32, 1.1, true], [22, 17, -38, 1.3, false], [33, 13, -30, 0.9, false],
    ];
    skyClouds.forEach(([x, y, z, s, gold], i) => {
      const c = makeCloud3D(101 + i * 7, gold ? CLOUD_GOLD : CLOUD_DAY, s);
      c.g.position.set(x, y, z); R.add(c.g); this.assetUpdates.push(c.update);
      this.cloudGroups.push({ g: c.g, baseY: y });
    });
    // ---- sea (shared backdrop, scrolling) ----
    this.seaTex = water(); this.seaTex.wrapS = this.seaTex.wrapT = THREE.RepeatWrapping; this.seaTex.repeat.set(16, 16);
    this.sea = plane(400, 400, lam("blamSea", () => ({ color: "#6A8A9A", map: this.seaTex })));
    this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.05; R.add(this.sea);
    // ---- foreground waves: 5 elongated foam streaks in the near sea ----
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
    // ---- sky life: volumetric 3D clouds + distant islands + birds ----
    this.skyLife = new THREE.Group(); R.add(this.skyLife);
    const cloudA = makeCloud3D(21); cloudA.g.position.set(-10, 13, -28); this.skyLife.add(cloudA.g); this.assetUpdates.push(cloudA.update);
    const cloudB = makeCloud3D(33, CLOUD_GOLD, 1.15); cloudB.g.position.set(12, 14, -32); this.skyLife.add(cloudB.g); this.assetUpdates.push(cloudB.update);
    const cloudC = makeCloud3D(47, CLOUD_GOLD, 0.9); cloudC.g.position.set(2, 12, -26); this.skyLife.add(cloudC.g); this.assetUpdates.push(cloudC.update);
    this.cloudGroups.push({ g: cloudA.g, baseY: 13 }, { g: cloudB.g, baseY: 14 }, { g: cloudC.g, baseY: 12 });
    const isl1 = makeDistantIsland(7, 1.1); isl1.g.position.set(-13, 0, -36); this.skyLife.add(isl1.g);
    const isl2 = makeDistantIsland(5, 0.8); isl2.g.position.set(15, 0, -40); this.skyLife.add(isl2.g);
    const birds = makeBirds(5); birds.g.position.set(0, 9, -18); this.skyLife.add(birds.g); this.assetUpdates.push(birds.update);
    // ---- environment groups ----
    this.peta = new THREE.Group(); this.istana = new THREE.Group(); this.benteng = new THREE.Group();
    this.hutan = new THREE.Group(); this.medan = new THREE.Group(); this.desa = new THREE.Group();
    this.timeline = new THREE.Group(); this.pantai = new THREE.Group(); this.pasar = new THREE.Group();
    this.props = new THREE.Group();
    R.add(this.peta, this.istana, this.benteng, this.hutan, this.medan, this.desa, this.timeline, this.pantai, this.pasar, this.props);
    this.buildPeta(); this.buildIstana(); this.buildBenteng(); this.buildHutan(); this.buildMedan();
    this.buildDesa(); this.buildTimeline(); this.buildPantai(); this.buildPasar(); this.buildProps();
    // ---- ships (fluyt rebuild from assets.ts) ----
    const setDefaultFlag = (sh: Ship) => {
      const m = sh.flag.material as THREE.MeshLambertMaterial;
      m.map = flagTex(); m.needsUpdate = true;
    };
    this.mainShip = makeFluytShip(1.4, true); this.mainShip.g.layers.set(NOINK);
    this.mainShip.sails.forEach((s) => s.layers.set(NOINK));
    setDefaultFlag(this.mainShip);
    this.flags.push(this.mainShip.flag); this.sails.push(...this.mainShip.sails); this.props.add(this.mainShip.g);
    for (let i = 0; i < 2; i++) {
      const s = makeFluytShip(0.7, false); s.sails.forEach((sa) => sa.layers.set(NOINK));
      setDefaultFlag(s);
      this.flags.push(s.flag); this.sails.push(...s.sails);
      this.smallShips.push(s); this.props.add(s.g);
    }
    this.farShip = makeFluytShip(0.8, false); this.farShip.sails.forEach((sa) => sa.layers.set(NOINK));
    setDefaultFlag(this.farShip);
    this.flags.push(this.farShip.flag); this.sails.push(...this.farShip.sails);
    this.props.add(this.farShip.g);
    // fort flag waves too
    this.flags.push(this.fort.flag);
  }

  // ---------------- environment builders ----------------
  private buildPeta() {
    const g = this.peta;
    // Dark table ground under the map (the map is the subject, not the sea).
    const ground = plane(30, 20, lam("blamMapGround", () => ({ color: "#2A2418" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -1); g.add(ground);
    // The Java map, flat on the table, tilted slightly toward the camera.
    const map = plane(8, 5, new THREE.MeshLambertMaterial({ map: javaMapTex() }));
    map.rotation.x = -Math.PI / 2 + 0.12; map.position.set(0, 0.06, -1.5); g.add(map);
    // Gold glow at the east tip (Blambangan): a soft disc on the map.
    const glow = plane(1.6, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#E8C85A", transparent: true, opacity: 0.7, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2 + 0.12; glow.position.set(2.6, 0.09, -1.5); glow.layers.set(NOINK); g.add(glow);
    // Big numbers for S01: one canvas, "80.000" gold, "JADI" small, "8.000" pale.
    this.bigNumbers = plane(2.6, 1.3, new THREE.MeshBasicMaterial({ map: ctex("blamBigNumbers", 1024, 512, (c) => {
      c.fillStyle = "#241A10"; c.fillRect(0, 0, 1024, 512);
      c.fillStyle = "rgba(255,255,255,0.06)";
      for (let i = 0; i < 40; i++) { c.fillRect((i * 97) % 1024, (i * 61) % 512, 60, 36); }
      c.textAlign = "center";
      c.fillStyle = "#E8C85A"; c.font = "800 150px Poppins, sans-serif"; c.fillText("80.000", 512, 180);
      c.fillStyle = "#F2EEE2"; c.font = "800 60px Poppins, sans-serif"; c.fillText("JADI", 512, 280);
      c.fillStyle = "#E8E0D0"; c.font = "800 150px Poppins, sans-serif"; c.fillText("8.000", 512, 450);
    }), transparent: true }));
    this.bigNumbers.position.set(0, 1.9, 0.3); this.bigNumbers.layers.set(NOINK); g.add(this.bigNumbers);
    // JAWA label for S02.
    this.jawaLabel = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blamJawa", "JAWA", "#F2EEE2", "#241A10"), transparent: true }));
    this.jawaLabel.position.set(0, 2.3, -1); this.jawaLabel.layers.set(NOINK); g.add(this.jawaLabel);
    // Grass tufts at the table edge so the map shot is not a bare board.
    [[-3.4, 2.2], [3.4, 2.4], [-3.0, -3.4]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(31 + i * 5, 1.2); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildIstana() {
    const g = this.istana;
    const ground = plane(30, 30, lam("blamCourtGround", () => ({ color: "#7A8A5A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Candi bentar split gate at the back.
    this.candi = makeCandiBentar(1);
    this.candi.g.position.set(0, 0, -2.2); g.add(this.candi.g);
    this.candi.banners.forEach((b) => this.flags.push(b as unknown as THREE.Mesh));
    // BLAMBANGAN sign above the gate.
    this.blamSign = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: textPlate("blamSign", "BLAMBANGAN", "#E8C85A", "#241A10"), transparent: true }));
    this.blamSign.position.set(0, 2.9, -2.2); this.blamSign.layers.set(NOINK); g.add(this.blamSign);
    // Pavilion: four posts + a pyramid roof, to the right of the gate.
    const pav = new THREE.Group();
    const post = lam("blamPavPost", () => ({ color: "#5A3A1A" }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
      const p = cyl(0.08, 0.1, 1.8, post, 8); p.position.set(x * 0.9, 0.9, z * 0.7); pav.add(p);
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.9, 4), lam("blamPavRoof", () => ({ color: "#A03028" })));
    roof.position.y = 2.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; pav.add(roof);
    pav.position.set(2.6, 0, -2.6); g.add(pav);
    // Majapahit temple for S06: a dark stepped pyramid behind the court.
    const temple = new THREE.Group();
    const stone = lam("blamTempleStone", () => ({ color: "#5A4A3A" }));
    const stoneDark = lam("blamTempleDark", () => ({ color: "#3A2A22" }));
    [[3.4, 0.5, 3.0], [2.6, 1.1, 2.2], [1.8, 1.7, 1.5]].forEach(([w, y, d], i) => {
      const b = box(w, 0.6, d, i === 2 ? stoneDark : stone); b.position.y = y; temple.add(b);
    });
    const top = box(1.0, 0.5, 0.9, stoneDark); top.position.y = 2.25; temple.add(top);
    temple.position.set(-2.8, 0, -4.5); g.add(temple);
    // 1478 plate for S06.
    this.year1478 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blam1478", "1478", "#E8C85A", "#241A10"), transparent: true }));
    this.year1478.position.set(0, 2.0, 0); this.year1478.layers.set(NOINK); g.add(this.year1478);
    // Grass tufts + a nutmeg tree so the court is not a bare field.
    [[-3.2, 1.5], [3.2, 1.8]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(41 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
    const tree = makeNutmegTree(3.2); tree.g.position.set(-3.4, 0, -1.2); g.add(tree.g); this.assetUpdates.push(tree.update);
  }

  private buildBenteng() {
    const g = this.benteng;
    const ground = plane(30, 30, lam("blamFortGround", () => ({ color: "#8A7A64", map: rep(cobbleHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    this.fort = makeFort();
    g.add(this.fort.g);
    // Siege tents outside the wall (S09): two canvas tents + a war drum.
    const tentMat = lam("blamTent", () => ({ color: "#8A7A5A" }));
    [[-2.2, 4.6], [2.4, 4.8]].forEach(([x, z]) => {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.2, 6), tentMat);
      tent.position.set(x, 0.6, z); tent.castShadow = true; g.add(tent);
    });
    const drum = cyl(0.35, 0.35, 0.5, lam("blamDrum", () => ({ color: "#7A2A2A" })), 10);
    drum.rotation.z = Math.PI / 2; drum.position.set(-1.2, 0.35, 2.2); g.add(drum);
    // Siege ladders leaning on the north wall.
    [-1.5, 1.5].forEach((x) => {
      const ladder = new THREE.Group();
      const wood = lam("blamLadder", () => ({ color: "#6A4A2A" }));
      [-0.15, 0.15].forEach((dx) => {
        const rail = box(0.06, 2.4, 0.06, wood); rail.position.set(dx, 1.2, 0); ladder.add(rail);
      });
      for (let i = 0; i < 5; i++) {
        const rung = box(0.36, 0.05, 0.05, wood); rung.position.set(0, 0.4 + i * 0.4, 0); ladder.add(rung);
      }
      ladder.position.set(x, 0, -2.6); ladder.rotation.x = -0.35; g.add(ladder);
    });
    // PANARUKAN sign + 100 HARI plate.
    this.panarukanSign = plane(2.4, 1.2, new THREE.MeshBasicMaterial({ map: textPlate("blamPanarukan", "PANARUKAN", "#F2EEE2", "#241A10"), transparent: true }));
    this.panarukanSign.position.set(0, 2.6, -2.6); this.panarukanSign.layers.set(NOINK); g.add(this.panarukanSign);
    this.hari100 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blam100", "100 HARI", "#E8C85A", "#241A10"), transparent: true }));
    this.hari100.position.set(0, 2.0, 0); this.hari100.layers.set(NOINK); g.add(this.hari100);
  }

  private buildHutan() {
    const g = this.hutan;
    const ground = plane(30, 30, lam("blamForestGround", () => ({ color: "#3A5A2A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Alas Purwo forest: tall trees in two rows, a path through the middle.
    const treeSpots: [number, number, number][] = [
      [-3.5, -2, 4.5], [-2.2, -4, 5.2], [2.8, -3, 4.8], [3.6, -5, 5.5],
      [-4.2, 1.5, 4.0], [4.0, 1.0, 4.2], [-1.8, -6, 5.8], [1.6, -7, 5.0],
    ];
    treeSpots.forEach(([x, z, h], i) => {
      const tree = makeForestTree(11 + i * 7, h); tree.g.position.set(x, 0, z); g.add(tree.g); this.assetUpdates.push(tree.update);
    });
    const path = plane(1.6, 14, lam("blamPath", () => ({ color: "#8A7A5A", map: rep(cobbleHD(), 8, 8) })));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -1); g.add(path);
    // The mountain to the east (Gunung Raung/Ijen): a volcano silhouette.
    const mountain = makeVolcano(6, 4); mountain.g.position.set(-6, 0, -9); g.add(mountain.g); this.assetUpdates.push(mountain.update);
    // Grass tufts along the path.
    [[-1.2, 2.5], [1.3, 3.0], [-1.0, -3.5]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(51 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildMedan() {
    const g = this.medan;
    const ground = plane(30, 30, lam("blamFieldGround", () => ({ color: "#7A6A4A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Spears stuck in the ground + round shields, the battlefield litter.
    [[-1.8, -1.5, 0.2], [-0.9, -2.2, -0.3], [1.4, -1.8, 0.4], [2.2, 0.5, -0.2]].forEach(([x, z, tilt], i) => {
      const spear = makeSpear(); spear.position.set(x, 0, z); spear.rotation.z = tilt; g.add(spear);
      if (i % 2 === 0) {
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 12), lam("blamShield", () => ({ color: "#7A2A2A" })));
        shield.rotation.x = Math.PI / 2 - 0.3; shield.position.set(x + 0.4, 0.35, z + 0.3); shield.castShadow = true; g.add(shield);
      }
    });
    // Clash dust puff (clashPhase drives it in update()).
    this.clashPuff = plane(1.6, 1.0, new THREE.MeshBasicMaterial({ map: softDiscTex(), color: "#D8C8A8", transparent: true, opacity: 0, depthWrite: false }));
    this.clashPuff.position.set(0, 0.8, 0); this.clashPuff.layers.set(NOINK); g.add(this.clashPuff);
    // PUPUTAN BAYU banner + 1771 plate.
    this.puputanBanner = plane(2.6, 1.3, new THREE.MeshBasicMaterial({ map: textPlate("blamPuputan", "PUPUTAN BAYU", "#E8C85A", "#241A10"), transparent: true }));
    this.puputanBanner.position.set(0, 2.5, -1.5); this.puputanBanner.layers.set(NOINK); g.add(this.puputanBanner);
    this.year1771 = plane(1.8, 0.9, new THREE.MeshBasicMaterial({ map: textPlate("blam1771", "1771", "#E8C85A", "#241A10"), transparent: true }));
    this.year1771.position.set(0, 2.0, 0); this.year1771.layers.set(NOINK); g.add(this.year1771);
    // The VOC fort below the hill (small, far).
    const smallFort = makeFort();
    smallFort.g.scale.setScalar(0.5); smallFort.g.position.set(1.5, 0, -6); g.add(smallFort.g);
  }

  private buildDesa() {
    const g = this.desa;
    const ground = plane(30, 30, lam("blamVillageGround", () => ({ color: "#7A8A5A", map: rep(grassHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Leaf-roofed village houses, empty in S18, alive in S05.
    const houseSpots: [number, number, number, string, string][] = [
      [-2.6, -2.5, 0.9, "#C8B898", "#5A6A3A"], [2.7, -2.8, 1.0, "#E8DCC0", "#6B4A2A"],
      [-3.0, 1.2, 0.8, "#D8C8A8", "#5A6A3A"], [3.1, 0.8, 0.85, "#C8B898", "#6B4A2A"],
    ];
    houseSpots.forEach(([x, z, s, wall, roof], i) => {
      const house = makeVillageHouse(2.2 * s, 1.8 * s, 2.0 * s, { wall, roof, doorLeft: i % 2 === 0 });
      house.g.position.set(x, 0, z); house.g.rotation.y = (i % 2 ? 1 : -1) * 0.25;
      g.add(house.g); this.assetUpdates.push(house.update);
    });
    // One waringin tree alone in the middle of the empty village.
    const waringin = makeNutmegTree(5.0); waringin.g.position.set(-2.2, 0, -1.5); g.add(waringin.g); this.assetUpdates.push(waringin.update);
    // Overturned boat on the beach (S18 only, gated in update()).
    const boat = makeCapsizedBoat(); boat.g.position.set(2.4, 0, 2.2); boat.g.rotation.y = 0.6; g.add(boat.g);
    boat.g.name = "capsizedBoat";
    // Population counter board + posts (S18 only, gated in update()).
    this.counterCv = document.createElement("canvas");
    this.counterCv.width = 512; this.counterCv.height = 256;
    this.counterTex = new THREE.CanvasTexture(this.counterCv);
    this.counterPlane = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: this.counterTex, transparent: true }));
    this.counterPlane.position.set(0, 1.35, 0); this.counterPlane.layers.set(NOINK); g.add(this.counterPlane);
    [-1.2, 1.2].forEach((x) => {
      const post = box(0.12, 1.4, 0.12, lam("blamCounterPost", () => ({ color: "#3A2A1A" })));
      post.position.set(x, 0.7, 0); g.add(post); this.counterPosts.push(post);
    });
    // Grass tufts so the empty village is not a bare field.
    [[-1.5, 2.8], [1.6, 3.0]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(61 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildTimeline() {
    const g = this.timeline;
    const ground = plane(30, 20, lam("blamTimelineGround", () => ({ color: "#2A2418" })));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -1); g.add(ground);
    // Timeline ribbon 1478 -> 1771.
    this.timelinePlane = plane(6.0, 0.5, new THREE.MeshBasicMaterial({ map: ctex("blamTimeline", 1024, 128, (c) => {
      c.fillStyle = "#C9A227"; c.fillRect(0, 54, 1024, 20);
      c.fillStyle = "#F2EEE2"; c.font = "800 56px Poppins, sans-serif"; c.textAlign = "center";
      c.fillText("1478", 90, 46); c.fillText("1771", 934, 46);
      c.fillStyle = "#E8C85A"; c.beginPath(); c.arc(90, 64, 14, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(934, 64, 14, 0, Math.PI * 2); c.fill();
    }), transparent: true }));
    this.timelinePlane.position.set(0, 1.0, 0); this.timelinePlane.layers.set(NOINK); g.add(this.timelinePlane);
    // Small candi bentar at the 1478 end.
    this.candiSmall = makeCandiBentar(0.6);
    this.candiSmall.g.position.set(-2.6, 0, -1.2); g.add(this.candiSmall.g);
    // 300 TAHUN plate for S22.
    this.year300 = plane(2.2, 1.1, new THREE.MeshBasicMaterial({ map: textPlate("blam300", "300 TAHUN", "#E8C85A", "#241A10"), transparent: true }));
    this.year300.position.set(0, 2.0, 0); this.year300.layers.set(NOINK); g.add(this.year300);
    // Grass tufts at the edges.
    [[-3.2, 2.4], [3.2, 2.6]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(71 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildPantai() {
    const g = this.pantai;
    const sand = plane(30, 16, lam("blamBeachSand", () => ({ color: "#C8B090" })));
    sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.01, 3); g.add(sand);
    // A fishing boat far out on the sea (the farShip is positioned in update()).
    const birds = makeBirds(9); birds.g.position.set(0, 8, -14); g.add(birds.g); this.assetUpdates.push(birds.update);
    // Grass tufts at the beach edge.
    [[-3.0, 2.0], [3.0, 2.2]].forEach(([x, z], i) => {
      const tuft = makeGrassTuft(81 + i * 5, 1.1); tuft.g.position.set(x, 0, z); g.add(tuft.g); this.assetUpdates.push(tuft.update);
    });
  }

  private buildPasar() {
    const g = this.pasar;
    const ground = plane(30, 30, lam("blamMarketGround", () => ({ color: "#8A7A5A", map: rep(cobbleHD(), 8, 8) })));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
    // Market stalls: trade tables with colourful cloth.
    [[-2.0, -1.5, "#A03028"], [0.2, -2.2, "#2E6A4A"], [2.2, -1.2, "#C86A1A"]].forEach(([x, z, col], i) => {
      const table = makeTradeTable(); table.g.position.set(x as number, 0, z as number); g.add(table.g); this.assetUpdates.push(table.update);
      const cloth = box(1.6, 0.08, 1.0, lam(`blamCloth${i}`, () => ({ color: col as string })));
      cloth.position.set(x as number, 0.95, z as number); g.add(cloth);
    });
    // Houses behind the market.
    const house = makeVillageHouse(2.4, 1.9, 2.1, { wall: "#E8DCC0", roof: "#8A3A2A", doorLeft: true }); house.g.position.set(-3.2, 0, -3.5); g.add(house.g); this.assetUpdates.push(house.update);
    const house2 = makeVillageHouse(2.2, 1.8, 2.0, { wall: "#C8B898", roof: "#5A6A3A", doorLeft: false }); house2.g.position.set(3.3, 0, -3.8); g.add(house2.g); this.assetUpdates.push(house2.update);
    // Question card for S23.
    this.qcard = plane(2.4, 1.2, new THREE.MeshBasicMaterial({ map: textPlate("blamQcard", "MENANG ATAU TRAGEDI?", "#F2EEE2", "#241A10", 110), transparent: true }));
    this.qcard.position.set(0, 2.2, -1.5); this.qcard.layers.set(NOINK); g.add(this.qcard);
    // Banners so the market is not a bare square.
    [-2.6, 2.6].forEach((x) => {
      const pole = cyl(0.05, 0.06, 2.6, lam("blamMarketPole", () => ({ color: "#3A2A1A" })), 8);
      pole.position.set(x, 1.3, -1.5); g.add(pole);
      const banner = plane(0.9, 0.6, new THREE.MeshLambertMaterial({ map: bannerTex(), side: THREE.DoubleSide }));
      banner.position.set(x, 2.3, -1.5); banner.layers.set(NOINK); g.add(banner);
      this.flags.push(banner);
    });
  }

  private buildProps() {
    // Spears for the fight poses (S03/S08/S16/S17): one per fight slot,
    // positioned at the pointing hand in update().
    for (let i = 0; i < 3; i++) {
      const spear = makeSpear();
      spear.visible = false;
      this.props.add(spear); this.spears.push(spear);
    }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** Camera-relative sun, frozen per shot (averaged over the shot's camera
   *  path), so the light does not swing while the camera glides. */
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

  /** Direction from the camera to the sun disc, so the halo disc sits at
   *  the per-shot screen spot (SUN_SPOT table). */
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
    // ---- three.quarks dust (dust.ts): deterministic motes, re-seeded and
    // re-simulated 0 -> f on every call, so it is idempotent no matter how
    // often update() runs for one frame.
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
    {
      const spot = SUN_SPOT[id] ?? { x: 0.52, y: 0.74, s: 40, c: "#FFE8B0", o: 1 };
      const dir = this.discDirFor(id, s);
      this.sunHalo.g.position.copy(cam.position).addScaledVector(dir, 300);
      this.sunHalo.set(spot.s, spot.c, spot.o);
      this.sunHalo.update(t);
    }
    // ---- sea scroll (waves roll from the first second) ----
    this.seaTex.offset.x = (t * 0.008) % 1; this.seaTex.offset.y = (t * 0.005) % 1;
    // ---- flags wave, sails billow, asset motion ----
    const pulse = beatPulse(t);
    this.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 2.2 + i * 1.3) * 0.22; });
    this.sails.forEach((sa, i) => { const k = 1 + 0.06 * Math.sin(t * 1.8 + i); sa.scale.set(k, 1, 1); });
    this.assetUpdates.forEach((fn) => fn(t));
    // ---- sky life (volumetric clouds, distant islands, birds): only the
    // wide sea/sky shots, never the close-ups or fort interiors.
    this.skyLife.visible = id === 2 || id === 5 || id === 14 || id === 15 || id === 19 || id === 20 || id === 24;
    this.fgWaves.visible = id === 2 || id === 5 || id === 14 || id === 15 || id === 19 || id === 20 || id === 24;
    this.fgWaves.children.forEach((m, i) => { m.position.x = (m.userData.bx as number) + Math.sin(t * 0.4 + i * 1.3) * 0.15; });
    // ---- environment gating (one environment per shot, all at the origin) ----
    this.peta.visible = id === 1 || id === 2 || id === 3 || id === 19;
    this.istana.visible = id === 4 || id === 6 || id === 7 || id === 12 || id === 13;
    this.benteng.visible = id === 8 || id === 9 || id === 15;
    this.hutan.visible = id === 10 || id === 11;
    this.medan.visible = id === 16 || id === 17;
    this.desa.visible = id === 5 || id === 18;
    this.timeline.visible = id === 21 || id === 22;
    this.pantai.visible = id === 14 || id === 24;
    this.pasar.visible = id === 20 || id === 23;
    this.props.visible = true;
    // ---- fort occluders: the south wall and gate hide for the close
    // fort shots, so the camera (inside the fort) never faces a flat wall.
    this.fort.southWall.visible = !(id === 8 || id === 9 || id === 15);
    this.fort.gate.visible = !(id === 8 || id === 9 || id === 15);
    this.fort.pole.visible = id === 8 || id === 15;
    this.fort.flag.visible = id === 8 || id === 15;
    // ---- per-shot props ----
    this.bigNumbers.visible = id === 1;
    if (id === 1) {
      const k = 0.9 * (1 + 0.05 * pulse + 0.06 * Math.exp(-(((u - 0.3) * 6) ** 2))); this.bigNumbers.scale.set(k, k, 1);
    }
    this.jawaLabel.visible = id === 2;
    this.blamSign.visible = id === 4 || id === 12 || id === 13;
    this.year1478.visible = id === 6;
    this.panarukanSign.visible = id === 8;
    this.hari100.visible = id === 9;
    this.puputanBanner.visible = id === 16;
    this.year1771.visible = id === 17;
    this.year300.visible = id === 22;
    this.timelinePlane.visible = id === 21 || id === 22;
    this.qcard.visible = id === 23;
    // S18 counter: 80.000 counts down to 8.000 across counterPhase.
    this.counterPlane.visible = id === 18;
    this.counterPosts.forEach((p) => { p.visible = id === 18; });
    if (id === 18) {
      const value = Math.round(80000 - 72000 * counterPhase(f));
      if (value !== this.lastCounter) {
        this.lastCounter = value;
        const g2 = this.counterCv.getContext("2d")!;
        g2.fillStyle = "#241A10"; g2.fillRect(0, 0, 512, 256);
        g2.fillStyle = "#E8C85A"; g2.font = "800 130px Poppins, sans-serif"; g2.textAlign = "center";
        g2.fillText(value.toLocaleString("id-ID"), 256, 165);
        this.counterTex.needsUpdate = true;
      }
    }
    // S18 only: the capsized boat marks the emptied village.
    this.desa.children.forEach((ch) => { if (ch.name === "capsizedBoat") ch.visible = id === 18; });
    // S16 clash dust puff (clashPhase drives it).
    this.clashPuff.visible = id === 16;
    if (id === 16) {
      const cp = clashPhase(f);
      const k = 0.5 + cp * 1.2;
      this.clashPuff.scale.set(k, k * 0.7, 1);
      (this.clashPuff.material as THREE.MeshBasicMaterial).opacity = cp > 0 ? (1 - cp) * 0.8 : 0;
      this.clashPuff.position.x = Math.sin(t * 0.8) * 0.3;
    }
    // ---- spears at the fight poses' pointing hands ----
    const fightSpots: { shot: number; x: number }[] = [
      { shot: 3, x: 1.15 }, { shot: 8, x: 1.1 }, { shot: 16, x: -0.15 }, { shot: 17, x: 0.55 },
    ];
    this.spears.forEach((sp, i) => {
      const spot = fightSpots[i];
      sp.visible = id === spot.shot;
      if (sp.visible) { sp.position.set(spot.x, 0.35, 0.2); sp.rotation.z = -0.15; }
    });
    // ---- ships per shot ----
    const bob = (i: number) => Math.sin(t * 1.4 + i * 1.7) * 0.05;
    const setFlag = (sh: Ship, tex: THREE.Texture) => {
      const m = sh.flag.material as THREE.MeshLambertMaterial;
      if (m.map !== tex) { m.map = tex; m.needsUpdate = true; }
    };
    this.mainShip.g.visible = false; this.smallShips.forEach((sh) => { sh.g.visible = false; }); this.farShip.g.visible = false;
    if (id === 14) {
      // VOC fluyt sails into the east Java bay, docking behind the beach.
      this.mainShip.g.visible = true;
      this.mainShip.g.position.set(-2.5 + 4 * glide(u), bob(0), -1.5);
      this.mainShip.g.rotation.z = Math.sin(t * 1.2) * 0.02;
      this.mainShip.g.scale.setScalar(0.8);
    } else if (id === 15) {
      // Two VOC ships off the fort by the sea.
      this.smallShips.forEach((sh, i) => {
        sh.g.visible = true; sh.g.scale.setScalar(1.0); setFlag(sh, flagTex());
        sh.g.position.set(-1.5 + i * 3.0, bob(i), -2.5 - i);
      });
    } else if (id === 21) {
      // The VOC ship sails above the timeline, behind the ribbon.
      this.mainShip.g.visible = true;
      const sink = Math.max(0, u - 0.7) / 0.3;
      this.mainShip.g.position.set(-6.2 + 10 * u, bob(0) - sink * 1.2, -1.5);
      this.mainShip.g.rotation.z = sink * 0.5;
      this.mainShip.g.scale.setScalar(0.75);
    } else if (id === 24) {
      // A small fishing boat sails slowly in the distance (end card).
      this.farShip.g.visible = true; this.farShip.g.position.set(-0.9, bob(0), -4.8);
      this.farShip.g.scale.setScalar(1.25);
    }
    if (id !== 14 && id !== 21) this.mainShip.g.scale.setScalar(1);
    if (id !== 21) this.mainShip.g.rotation.z = 0;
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
