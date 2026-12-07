// The 350 TAHUN world as one three.js scene: a classroom with the
// textbook, the open sea with a three-masted VOC ship, the Banten
// harbor, a spice market, the VOC charter desk, a Nusantara map wall,
// an archive room, a coastal fort at dusk, a jungle clearing, a
// timeline wall 1596 to 1945, and a hill with the red-and-white flag.
// All from code (boxGeometry, cylinders, cones, canvas-painted
// textures). NO GLB props anywhere. update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f).
// 24-shot board 2026-12-08 (story.ts). The people are staged by
// cast.ts (stage()), never built here. Deterministic seeded layout
// (seed 20261208 from story.ts). The ship sails, flags rise and fall,
// the stamp slams, the map lights up region by region. The book
// closes in S19 and the stamp hits in S20.
// Fixed landmarks (story.ts): textbook (0, 0.9, 0), ship z -6,
// map wall z -4, timeline wall z -4, fort (0, 0, -6), hill (0, 0, -4).
import * as THREE from "three";
import { V, lam, addVeg, Batch } from "./build";
import { ctex, cloudHD, rng, cobble, planks, planksHD, stoneHD, water, waterMarks, brick, facade, grassHD } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, focusAt, flagPhase, stampPhase, glide, clamp01, smooth } from "./story";

type Mats = Record<string, THREE.MeshLambertMaterial>;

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

// ---------------- canvas textures (all drawn from code, no images) ----------------
// The textbook page: cream paper, ruled lines, the giant "350" in dark red.
// This is the hook: the number fills the frame from f0.
const bookPageTex = () => ctex("bookPage350", 1024, 768, (g) => {
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#C9C2A8"; g.lineWidth = 3;
  for (let y = 120; y < 768; y += 56) { g.beginPath(); g.moveTo(70, y); g.lineTo(954, y); g.stroke(); }
  g.fillStyle = "#8A2A20";
  g.font = "800 300px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("350", 512, 330);
  g.fillStyle = "#3A2E26";
  g.font = "800 56px Poppins, sans-serif";
  g.fillText("TAHUN DIJAJAH", 512, 580);
  g.font = "400 34px Poppins, sans-serif"; g.fillStyle = "#6E6250";
  g.fillText("Indonesia dijajah Belanda selama", 512, 90);
});
// The textbook cover: dark red cloth, gold border, title. The "BUKAN 350
// TAHUN" stamp is a separate plane (stampText) that fades in with the
// stamp slam in S20, so the cover reads clean in S01/S02/S19.
const bookCoverTex = () => ctex("bookCover350", 1024, 768, (g) => {
  g.fillStyle = "#6E1F18"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#C9A227"; g.lineWidth = 10; g.strokeRect(36, 36, 952, 696);
  g.strokeStyle = "#C9A227"; g.lineWidth = 4; g.strokeRect(58, 58, 908, 652);
  g.fillStyle = "#F5F0DC"; g.font = "800 96px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("SEJARAH", 512, 300);
  g.fillText("INDONESIA", 512, 410);
  g.fillStyle = "#C9A227"; g.font = "400 40px Poppins, sans-serif";
  g.fillText("BUKU PELAJARAN", 512, 560);
});
// The rubber stamp text, red ink, slightly rotated, transparent background.
const stampTextTex = () => ctex("stampBUKAN", 1024, 384, (g) => {
  g.clearRect(0, 0, 1024, 384);
  g.fillStyle = "#A03028";
  g.font = "800 120px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.save(); g.translate(512, 192); g.rotate(-0.06);
  g.fillText("BUKAN", 0, -70); g.fillText("350 TAHUN", 0, 70); g.restore();
  g.strokeStyle = "#A03028"; g.lineWidth = 8; g.strokeRect(30, 30, 964, 324);
});
// The Nusantara map: parchment, islands as painted blobs, compass rose,
// year labels. The islands are stylised shapes, not a surveyed map.
// Portrait layout (1280x1600, aspect 0.8) to match the 5.2 x 6.5 m wall
// plane: a landscape map would never fit a portrait frame (proj check).
const mapTex = () => ctex("mapNusantara", 1280, 1600, (g) => {
  g.fillStyle = "#E8D9B0"; g.fillRect(0, 0, 1280, 1600);
  g.strokeStyle = "#8A7A5A"; g.lineWidth = 6; g.strokeRect(20, 20, 1240, 1560);
  const island = (cx: number, cy: number, rx: number, ry: number, rot: number, col: string) => {
    g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = col;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore();
  };
  // Sumatra (long, diagonal, upper left), Kalimantan (round, upper right),
  // Java (long, thin, middle), Sulawesi (star-like, lower middle),
  // Papua (big, bottom right).
  island(280, 420, 260, 80, -0.5, "#7A9A5A");
  island(935, 520, 190, 170, 0, "#6E8A4E");
  island(443, 810, 360, 55, -0.05, "#7A9A5A");
  island(984, 960, 100, 140, 0.3, "#7A9A5A");
  island(1033, 1255, 170, 120, 0, "#6E8A4E");
  g.fillStyle = "#3A2E26"; g.font = "800 64px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("NUSANTARA", 640, 110);
  g.font = "800 52px Poppins, sans-serif";
  g.fillText("1596", 280, 320);
  g.fillText("1602", 443, 700);
  g.fillText("1945", 1033, 1120);
  g.fillStyle = "#8A2A20"; g.font = "800 44px Poppins, sans-serif";
  g.fillText("BANTEN", 197, 780);
  // compass rose, top right.
  g.strokeStyle = "#3A2E26"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(1120, 180); g.lineTo(1120, 300); g.moveTo(1060, 240); g.lineTo(1180, 240); g.stroke();
  g.fillStyle = "#3A2E26"; g.font = "800 40px Poppins, sans-serif"; g.fillText("U", 1120, 160);
});
// The timeline wall: 1596 to 1945, a horizontal line with ticks, the big
// "349" in the middle, small labels under each tick.
const timelineTex = () => ctex("timeline1596_1945", 2048, 1024, (g) => {
  g.fillStyle = "#EFE8D2"; g.fillRect(0, 0, 2048, 1024);
  g.strokeStyle = "#3A2E26"; g.lineWidth = 10;
  g.beginPath(); g.moveTo(140, 512); g.lineTo(1908, 512); g.stroke();
  const ticks: [number, string][] = [[1596, "1596"], [1602, "1602"], [1800, "1800"], [1904, "1904"], [1912, "1912"], [1945, "1945"]];
  g.fillStyle = "#3A2E26"; g.font = "800 56px Poppins, sans-serif"; g.textAlign = "center";
  for (const [year, label] of ticks) {
    const x = 140 + ((year - 1596) / (1945 - 1596)) * 1768;
    g.beginPath(); g.moveTo(x, 470); g.lineTo(x, 554); g.stroke();
    g.fillText(label, x, 640);
  }
  g.fillStyle = "#8A2A20"; g.font = "800 220px Poppins, sans-serif";
  g.fillText("349", 1024, 300);
  g.fillStyle = "#3A2E26"; g.font = "800 52px Poppins, sans-serif";
  g.fillText("TAHUN, BUKAN SATU KUASA", 1024, 760);
  g.font = "400 40px Poppins, sans-serif"; g.fillStyle = "#6E6250";
  g.fillText("dari kedatangan pertama sampai kemerdekaan", 1024, 840);
});
// The VOC charter document: cream paper, ruled lines, a big "VOC" seal.
const charterTex = () => ctex("charterVOC", 1024, 768, (g) => {
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#C9C2A8"; g.lineWidth = 3;
  for (let y = 140; y < 640; y += 52) { g.beginPath(); g.moveTo(80, y); g.lineTo(944, y); g.stroke(); }
  g.fillStyle = "#3A2E26"; g.font = "800 72px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("OCTROOI", 512, 100);
  g.font = "400 36px Poppins, sans-serif"; g.fillStyle = "#6E6250";
  g.fillText("Vereenigde Oostindische Compagnie", 512, 680);
  g.fillStyle = "#8A2A20"; g.font = "800 150px Poppins, sans-serif";
  g.fillText("VOC", 512, 420);
});
// The crowd mural behind S22: many small figures facing a rising sun.
const muralTex = () => ctex("muralCrowd", 2048, 1024, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#2E3A5A"); grad.addColorStop(0.55, "#C96A3A"); grad.addColorStop(1, "#E8C878");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = "#F5D878"; g.beginPath(); g.arc(1024, 620, 180, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#241726";
  for (let i = 0; i < 24; i++) {
    const x = 80 + i * 82, h = 220 + ((i * 37) % 3) * 40;
    g.beginPath(); g.arc(x, 900 - h, 34, 0, Math.PI * 2); g.fill();
    g.fillRect(x - 26, 900 - h + 30, 52, h - 30);
  }
});
// The blackboard: dark green board, chalk text.
const blackboardTex = () => ctex("blackboard350", 1024, 512, (g) => {
  g.fillStyle = "#2E4A3A"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#F5F0DC"; g.font = "800 110px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("350 TAHUN?", 512, 220);
  g.font = "400 52px Poppins, sans-serif"; g.fillStyle = "#E8D9B0";
  g.fillText("benarkah begitu?", 512, 330);
});
// Sail cloth: cream with a red VOC mark.
const sailTex = () => ctex("sailVOC", 512, 512, (g) => {
  g.fillStyle = "#EFE8D2"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#C9C2A8"; g.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = "#8A2A20"; g.font = "800 140px Poppins, sans-serif"; g.textAlign = "center";
  g.fillText("VOC", 256, 290);
});
// Dutch tricolor flag (orange-white-blue, 1596 era orange).
const dutchFlagTex = () => ctex("flagDutch", 256, 160, (g) => {
  g.fillStyle = "#E86A20"; g.fillRect(0, 0, 256, 53);
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 53, 256, 54);
  g.fillStyle = "#2E4A7A"; g.fillRect(0, 107, 256, 53);
});
// Red-and-white flag.
const indoFlagTex = () => ctex("flagIndo", 256, 160, (g) => {
  g.fillStyle = "#C03028"; g.fillRect(0, 0, 256, 80);
  g.fillStyle = "#F5F0DC"; g.fillRect(0, 80, 256, 80);
});

// ---------------- the World ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8b8a8", 35, 450);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  // environments (each its own group, gated visible per shot in update())
  private classroom: THREE.Group; private sea: THREE.Group; private ship: THREE.Group;
  private harbor: THREE.Group; private market: THREE.Group; private charter: THREE.Group;
  private mapWall: THREE.Group; private palaces: THREE.Group; private archive: THREE.Group; private fort: THREE.Group;
  private jungle: THREE.Group; private timeline: THREE.Group; private hill: THREE.Group;
  private crowdGround: THREE.Group;
  // animated props (kept as refs so update() can pose them per frame)
  private shipSails: THREE.Mesh[] = [];
  private mapFlags: THREE.Mesh[] = [];
  private mapShades: THREE.Mesh[] = [];
  private mapCrowns: THREE.Mesh[] = [];
  private mapGlow: THREE.Mesh[] = [];
  private banners: THREE.Mesh[] = [];
  private fortFlag: THREE.Mesh;
  private hillFlag: THREE.Mesh;
  private stamp: THREE.Group; private stampText: THREE.Mesh;
  private bookPages: THREE.Mesh; private bookCover: THREE.Mesh;
  private timelineGlow: THREE.Mesh;
  private smokePuffs: THREE.Sprite[] = [];
  private smokeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private torchFlames: THREE.Sprite[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root, M: Mats = {};
    const mat = (key: string, make: () => THREE.MeshLambertMaterialParameters) => (M[key] ??= lam(key, make));
    // ---- sky + light (same rig as Trulek: gradient sky dome, sun disc + halo, 16 clouds) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const discTex = () => ctex("sunDisc350", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHalo350", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.8, 3.0), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#b8c0d0", "#5a5044", 0.8);
    this.sun = new THREE.DirectionalLight("#ffe0a8", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#3a4a7a", 0.2);
    this.rim = new THREE.DirectionalLight("#ffd8b0", 0);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target);
    this.cloudMaps = {
      dawn: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dawn.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      grey: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.grey.cloud)),
    };
    for (let i = 0; i < 16; i++) {
      const ring = i % 2, a = (i / 16) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dawn[i % 4], color: new THREE.Color(0.5, 0.55, 0.7), transparent: true, depthWrite: false, fog: false, opacity: 0.4 + (i % 5) * 0.08 }));
      const w = 120 + ((i * 37) % 4) * 35 + (i % 3) * 12;
      const h = w * (0.28 + (i % 4) * 0.07);
      m.position.set(Math.cos(a) * d, 90 + (i % 5) * 28 + (i % 3) * 9, Math.sin(a) * d); m.scale.set(w, h, 1);
      m.rotation.z = ((i * 13) % 7 - 3) * 0.02;
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w, h, op: 0.4 + (i % 5) * 0.08 }); R.add(m);
    }

    // ---- shared materials ----
    const wood = mat("wood350", () => ({ map: planksHD(), color: "#8A6E4A" }));
    const woodDark = mat("woodDark350", () => ({ map: planks(), color: "#5A4630" }));
    const floorWood = mat("floor350", () => ({ map: planksHD(), color: "#9A7A52" }));
    const wallPlaster = mat("wall350", () => ({ map: facade("wall350", 4, 3, { wall: "#E8DCC0", shutter: "#5A4630" }), color: "#E8DCC0" }));
    const stoneWall = mat("stone350", () => ({ map: stoneHD(), color: "#B8A888" }));
    const brickWall = mat("brick350", () => ({ map: brick(), color: "#8A5A42" }));
    const cobbleGround = mat("cobble350", () => ({ map: cobble(), color: "#9A8A6E" }));
    const grassGround = mat("grass350", () => ({ map: grassHD(), color: "#6E8A4E" }));
    const seaMat = mat("sea350", () => ({ map: water(), color: "#2E5A6E" }));
    const sailMat = mat("sail350", () => ({ map: sailTex(), color: "#EFE8D2" }));
    const hullMat = mat("hull350", () => ({ color: "#3A2A1E" }));
    const mastMat = mat("mast350", () => ({ color: "#5A4630" }));
    const goldMat = mat("gold350", () => ({ color: "#C9A227" }));
    const inkMat = mat("ink350", () => ({ color: "#241726" }));
    const paperMat = mat("paper350", () => ({ color: "#F5F0DC" }));

    // ================= CLASSROOM (S01, S02, S03, S19, S20, S23, S24) =================
    const classroom = this.classroom = new THREE.Group();
    const floor = plane(30, 30, floorWood); floor.rotation.x = -Math.PI / 2; floor.position.y = 0; classroom.add(floor);
    const backWall = plane(30, 9, wallPlaster); backWall.position.set(0, 4.5, -6); classroom.add(backWall);
    const leftWall = plane(20, 9, wallPlaster); leftWall.rotation.y = Math.PI / 2; leftWall.position.set(-8, 4.5, 2); classroom.add(leftWall);
    // window on the back wall, left: bright sky plane + frame + light shaft.
    const win = plane(2.4, 3.2, new THREE.MeshBasicMaterial({ color: "#CFE0F0" })); win.position.set(-4.5, 5, -5.98); win.layers.set(NOINK); classroom.add(win);
    // window frame: four thin bars around the bright pane (a solid box here
    // would cover the window itself).
    const winBarH = (y: number) => { const b = box(2.8, 0.2, 0.1, woodDark); b.position.set(-4.5, y, -5.96); classroom.add(b); };
    const winBarV = (x: number) => { const b = box(0.2, 3.6, 0.1, woodDark); b.position.set(x, 5, -5.96); classroom.add(b); };
    winBarH(6.7); winBarH(3.3); winBarV(-5.8); winBarV(-3.2);
    const shaft = plane(3.2, 6, new THREE.MeshBasicMaterial({ color: "#FFF2C8", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
    shaft.rotation.set(0.5, 0.3, 0.2); shaft.position.set(-3.2, 3, -3); shaft.layers.set(NOINK); classroom.add(shaft);
    // blackboard on the back wall, right.
    const board = plane(5.2, 2.6, new THREE.MeshLambertMaterial({ map: blackboardTex() })); board.position.set(3.5, 4.6, -5.97); classroom.add(board);
    // desk: top at y 0.85, the textbook sits on it at (0, 0.9, 0).
    const deskTop = box(2.2, 0.12, 1.4, wood); deskTop.position.set(0, 0.82, 0.2); classroom.add(deskTop);
    const deskLegL = box(0.12, 0.8, 1.2, woodDark); deskLegL.position.set(-0.95, 0.4, 0.2); classroom.add(deskLegL);
    const deskLegR = box(0.12, 0.8, 1.2, woodDark); deskLegR.position.set(0.95, 0.4, 0.2); classroom.add(deskLegR);
    // the textbook: a box with the page texture on top (open pages) and the
    // cover as a separate plane that scales up from the spine as it closes.
    const bookBase = box(1.5, 0.1, 1.05, new THREE.MeshLambertMaterial({ color: "#6E1F18" })); bookBase.position.set(0, 0.94, 0.2); classroom.add(bookBase);
    const pages = plane(1.44, 0.99, new THREE.MeshLambertMaterial({ map: bookPageTex() }));
    pages.rotation.x = -Math.PI / 2; pages.position.set(0, 1.0, 0.2); classroom.add(pages);
    this.bookPages = pages;
    const cover = plane(1.44, 0.99, new THREE.MeshLambertMaterial({ map: bookCoverTex() }));
    cover.rotation.x = -Math.PI / 2; cover.position.set(0, 1.01, 0.2); cover.scale.set(0.01, 1, 1); classroom.add(cover);
    this.bookCover = cover;
    // the rubber stamp: a wooden handle + a red base, hovering over the book.
    const stamp = this.stamp = new THREE.Group();
    const stampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 20), new THREE.MeshLambertMaterial({ color: "#A03028" }));
    stampBase.position.y = 0; stampBase.castShadow = true; stamp.add(stampBase);
    const stampHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.4, 12), woodDark);
    stampHandle.position.y = 0.26; stampHandle.castShadow = true; stamp.add(stampHandle);
    stamp.position.set(0, 1.7, 0.2); classroom.add(stamp);
    // the stamped text on the cover, fading in with the slam.
    const stampText = this.stampText = plane(1.3, 0.5, new THREE.MeshBasicMaterial({ map: stampTextTex(), transparent: true, opacity: 0, depthWrite: false }));
    stampText.rotation.x = -Math.PI / 2; stampText.position.set(0, 1.03, 0.2); stampText.layers.set(NOINK); classroom.add(stampText);
    // a few school chairs at the back, so the room is not empty.
    for (let i = -1; i <= 1; i++) {
      const chair = box(0.5, 0.5, 0.5, woodDark); chair.position.set(i * 1.6, 0.25, -3.5); classroom.add(chair);
    }
    R.add(classroom);

    // ================= SEA (S04) + SHIP (S04, S05) =================
    const sea = this.sea = new THREE.Group();
    const seaPlane = plane(700, 700, seaMat); seaPlane.rotation.x = -Math.PI / 2; seaPlane.position.y = 0; sea.add(seaPlane);
    const seaGlint = plane(700, 700, new THREE.MeshBasicMaterial({ map: waterMarks("far", 220, 30), transparent: true, opacity: 0.25, depthWrite: false }));
    seaGlint.rotation.x = -Math.PI / 2; seaGlint.position.y = 0.02; seaGlint.layers.set(NOINK); sea.add(seaGlint);
    R.add(sea);
    // the VOC ship: hull, stern castle, three masts, square sails, Dutch flag.
    const ship = this.ship = new THREE.Group();
    const hull = box(4.2, 1.1, 1.5, hullMat); hull.position.y = 0.55; ship.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.6, 4), hullMat); bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(2.8, 0.55, 0); bow.castShadow = true; ship.add(bow);
    const stern = box(1.2, 1.4, 1.5, hullMat); stern.position.set(-2.2, 1.4, 0); ship.add(stern);
    const rail = box(4.2, 0.25, 1.5, mastMat); rail.position.y = 1.2; ship.add(rail);
    const mastXs = [-1.4, 0.2, 1.6], mastHs = [4.6, 5.6, 4.2];
    mastXs.forEach((x, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, mastHs[i], 8), mastMat);
      m.position.set(x, 1.1 + mastHs[i] / 2, 0); m.castShadow = true; ship.add(m);
      const sail = plane(1.9, 1.6, sailMat); sail.position.set(x, 1.1 + mastHs[i] - 1.1, 0.12); ship.add(sail);
      this.shipSails.push(sail);
    });
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), mastMat); flagPole.position.set(0.2, 7.2, 0); ship.add(flagPole);
    const flag = plane(0.9, 0.55, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    flag.position.set(0.68, 7.4, 0); ship.add(flag);
    R.add(ship);

    // ================= HARBOR (S05) =================
    const harbor = this.harbor = new THREE.Group();
    const quay = plane(30, 30, cobbleGround); quay.rotation.x = -Math.PI / 2; harbor.add(quay);
    const quayWater = plane(30, 14, seaMat); quayWater.rotation.x = -Math.PI / 2; quayWater.position.set(0, 0.02, -12); harbor.add(quayWater);
    // crates and barrels along the quay.
    const crateMat = mat("crate350", () => ({ map: planks(), color: "#8A6E4A" }));
    [[-4, -3], [-3.2, -2.4], [4.5, -3], [5.4, -2.2], [-5, 1.5]].forEach(([x, z]) => {
      const c = box(0.9, 0.9, 0.9, crateMat); c.position.set(x, 0.45, z); c.rotation.y = (x * 0.7) % 0.6; harbor.add(c);
    });
    [[-2, -4], [3, -4.5], [6, 0.5]].forEach(([x, z]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.0, 12), crateMat);
      b.position.set(x, 0.5, z); b.castShadow = true; harbor.add(b);
    });
    // a rope coil and a mooring post.
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.3, 8), woodDark); post.position.set(1.8, 0.65, -4.5); harbor.add(post);
    R.add(harbor);

    // ================= MARKET (S06) =================
    const market = this.market = new THREE.Group();
    const mGround = plane(30, 30, cobbleGround); mGround.rotation.x = -Math.PI / 2; market.add(mGround);
    // two stalls: posts, striped awning, counter, goods.
    const awnTex = ctex("awnStripe350", 512, 128, (g) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#C03028" : "#F5F0DC"; g.fillRect(i * 64, 0, 64, 128); }
    });
    const awnMat = new THREE.MeshLambertMaterial({ map: awnTex, side: THREE.DoubleSide });
    const stall = (x: number, z: number, rot: number) => {
      const s = new THREE.Group();
      const counter = box(2.6, 0.9, 1.1, wood); counter.position.y = 0.45; s.add(counter);
      const awn = plane(2.8, 1.4, awnMat); awn.rotation.x = -Math.PI / 2 + 0.25; awn.position.y = 2.3; s.add(awn);
      [[-1.2, -0.4], [1.2, -0.4], [-1.2, 0.4], [1.2, 0.4]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 6), woodDark); p.position.set(px, 1.15, pz); s.add(p);
      });
      const sackMat = new THREE.MeshLambertMaterial({ color: "#8A6E3A" });
      for (let i = 0; i < 3; i++) {
        const sack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), sackMat);
        sack.scale.y = 0.8; sack.position.set(-0.7 + i * 0.7, 1.05, 0); sack.castShadow = true; s.add(sack);
      }
      s.position.set(x, 0, z); s.rotation.y = rot; market.add(s);
    };
    stall(-2.6, -2.5, 0.3); stall(2.8, -2.8, -0.25);
    // the scales: a table, a post, a beam, two pans, a spice pile.
    const scaleTable = box(1.4, 0.1, 0.9, wood); scaleTable.position.set(0, 0.8, 0.4); market.add(scaleTable);
    const scalePost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), inkMat); scalePost.position.set(0, 1.35, 0.4); market.add(scalePost);
    const beam = box(1.2, 0.05, 0.05, inkMat); beam.position.set(0, 1.85, 0.4); market.add(beam);
    [-0.55, 0.55].forEach((dx) => {
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.08, 12), goldMat);
      pan.position.set(dx, 1.65, 0.4); market.add(pan);
    });
    const spice = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 10), new THREE.MeshLambertMaterial({ color: "#6E4A1E" }));
    spice.position.set(-0.55, 1.78, 0.4); market.add(spice);
    R.add(market);

    // ================= CHARTER DESK (S07) =================
    const charter = this.charter = new THREE.Group();
    const cFloor = plane(20, 20, floorWood); cFloor.rotation.x = -Math.PI / 2; charter.add(cFloor);
    const cWall = plane(20, 8, wallPlaster); cWall.position.set(0, 4, -4); charter.add(cWall);
    const cDesk = box(2.6, 0.15, 1.5, wood); cDesk.position.set(0, 0.8, 0.3); charter.add(cDesk);
    const cLegL = box(0.14, 0.8, 1.3, woodDark); cLegL.position.set(-1.15, 0.4, 0.3); charter.add(cLegL);
    const cLegR = box(0.14, 0.8, 1.3, woodDark); cLegR.position.set(1.15, 0.4, 0.3); charter.add(cLegR);
    const doc = plane(1.5, 1.1, new THREE.MeshLambertMaterial({ map: charterTex() }));
    doc.rotation.x = -Math.PI / 2; doc.rotation.z = 0.06; doc.position.set(0, 0.9, 0.3); charter.add(doc);
    const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.5, 6), paperMat);
    quill.rotation.set(0.4, 0, 1.1); quill.position.set(0.7, 0.95, 0.5); charter.add(quill);
    const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 10), inkMat);
    inkwell.position.set(0.85, 0.94, 0.1); charter.add(inkwell);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), new THREE.MeshLambertMaterial({ color: "#8A2A20" }));
    seal.position.set(-0.45, 0.92, 0.55); charter.add(seal);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.35, 8), paperMat);
    candle.position.set(-0.95, 1.05, 0.1); charter.add(candle);
    R.add(charter);

    // ================= MAP WALL (S08, S10, S12, S17, S18) =================
    // Portrait wall map: 5.2 wide x 6.5 tall, centred (0, 3.25, -4), so it
    // spans y 0..6.5 and fits a portrait frame at the pull-out cameras.
    const mapWall = this.mapWall = new THREE.Group();
    const mapPlane = plane(5.2, 6.5, new THREE.MeshLambertMaterial({ map: mapTex() }));
    mapPlane.position.set(0, 3.25, -4); mapWall.add(mapPlane);
    const mapFrame = box(5.6, 6.9, 0.12, woodDark); mapFrame.position.set(0, 3.25, -4.08); mapWall.add(mapFrame);
    // Dutch flag markers: small tricolor planes that pop in one by one in S08.
    // Map plane spans x -2.6..2.6, y 0..6.5 at z -4: island spots in world
    // coords: Sumatra (-1.5, 4.8), Java (-0.8, 3.2), Kalimantan (1.2, 4.4),
    // Sulawesi (1.4, 2.6), Papua (1.6, 1.4), Banten (-1.8, 3.8).
    const flagSpots: [number, number][] = [[-1.5, 4.8], [-0.8, 3.2], [1.2, 4.4], [1.4, 2.6], [1.6, 1.4], [-1.8, 3.8]];
    flagSpots.forEach(([x, y]) => {
      const f = plane(0.5, 0.32, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
      f.position.set(x, y, -3.92); f.scale.set(0.01, 0.01, 1); mapWall.add(f);
      this.mapFlags.push(f);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), woodDark);
      pole.position.set(x - 0.26, y - 0.1, -3.93); mapWall.add(pole);
    });
    // Blue shading over the coastal spots the Dutch held first (S12).
    const shadeSpots: [number, number, number][] = [[-1.5, 4.2, 1.0], [-0.8, 3.2, 1.1], [1.2, 4.4, 0.9]];
    shadeSpots.forEach(([x, y, r]) => {
      const s = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: "#2E4A7A", transparent: true, opacity: 0, depthWrite: false }));
      s.position.set(x, y, -3.9); mapWall.add(s);
      this.mapShades.push(s);
    });
    // Gold crowns over the kingdoms (S10): small cones on the map.
    const crownSpots: [number, number][] = [[-1.5, 5.4], [1.2, 5.0], [1.4, 3.2], [1.6, 2.0]];
    crownSpots.forEach(([x, y]) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 4), goldMat);
      c.position.set(x, y, -3.9); c.rotation.x = 0; c.visible = false; mapWall.add(c);
      this.mapCrowns.push(c);
    });
    // Warm glow planes that light the regions up one by one (S17/S18).
    const glowSpots: [number, number, number][] = [[-1.5, 4.2, 1.1], [-0.8, 3.2, 1.2], [1.2, 4.4, 1.0], [1.4, 2.6, 0.9], [1.6, 1.4, 1.0]];
    glowSpots.forEach(([x, y, r]) => {
      const gl = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: "#FFD878", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      gl.position.set(x, y, -3.88); mapWall.add(gl);
      this.mapGlow.push(gl);
    });
    R.add(mapWall);

    // ================= PALACES (S11) =================
    // Three Javanese pendopo palaces at x -3, 0, 3, z -3.5, in front of the
    // map wall position: tiered roofs, gold spires, red banners that wave.
    // S11 was missing an environment (every group was gated off); the
    // sultan would have floated in empty sky.
    const palaces = this.palaces = new THREE.Group();
    const pGround = plane(20, 20, grassGround); pGround.rotation.x = -Math.PI / 2; palaces.add(pGround);
    const bannerMat = new THREE.MeshLambertMaterial({ color: "#A03028", side: THREE.DoubleSide });
    [-3, 0, 3].forEach((x) => {
      const platform = box(2.2, 0.3, 2.2, stoneWall); platform.position.set(x, 0.15, -3.5); palaces.add(platform);
      [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([dx, dz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8), woodDark);
        post.position.set(x + dx, 1.1, -3.5 + dz); palaces.add(post);
      });
      const roof1 = box(2.6, 0.25, 2.6, new THREE.MeshLambertMaterial({ color: "#5A4630" })); roof1.position.set(x, 1.95, -3.5); palaces.add(roof1);
      const roof2 = box(1.8, 0.25, 1.8, new THREE.MeshLambertMaterial({ color: "#5A4630" })); roof2.position.set(x, 2.25, -3.5); palaces.add(roof2);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), goldMat); spire.position.set(x, 2.7, -3.5); palaces.add(spire);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), woodDark);
      pole.position.set(x + 1.4, 0.8, -3.0); palaces.add(pole);
      const banner = plane(0.5, 0.8, bannerMat); banner.position.set(x + 1.65, 1.4, -3.0); palaces.add(banner);
      this.banners.push(banner);
    });
    R.add(palaces);

    // ================= ARCHIVE ROOM (S09) =================
    const archive = this.archive = new THREE.Group();
    const aFloor = plane(20, 20, floorWood); aFloor.rotation.x = -Math.PI / 2; archive.add(aFloor);
    const aWall = plane(20, 8, wallPlaster); aWall.position.set(0, 4, -4); archive.add(aWall);
    // shelves full of books and scrolls.
    const shelfMat = woodDark;
    for (let row = 0; row < 3; row++) {
      const shelf = box(9, 0.1, 0.5, shelfMat); shelf.position.set(0, 1.6 + row * 1.5, -3.7); archive.add(shelf);
      for (let i = 0; i < 9; i++) {
        const book = box(0.32, 1.1 + ((i * 13) % 3) * 0.15, 0.3, new THREE.MeshLambertMaterial({ color: ["#6E1F18", "#2E4A7A", "#5A4630", "#8A6E3A"][(i + row) % 4] }));
        book.position.set(-4 + i * 1.0, 2.2 + row * 1.5, -3.7); archive.add(book);
      }
    }
    // a scroll on the desk and a hanging lamp.
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.0, 10), paperMat);
    scroll.rotation.z = Math.PI / 2; scroll.position.set(0, 0.95, 0.4); archive.add(scroll);
    const aDesk = box(1.8, 0.12, 1.0, wood); aDesk.position.set(0, 0.85, 0.4); archive.add(aDesk);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: "#FFD878" }));
    lamp.position.set(0, 5.5, -1); lamp.layers.set(NOINK); archive.add(lamp);
    const dust = plane(2.5, 5, new THREE.MeshBasicMaterial({ color: "#FFF2C8", transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
    dust.rotation.set(0.4, 0.2, 0.1); dust.position.set(0, 3, -2); dust.layers.set(NOINK); archive.add(dust);
    R.add(archive);

    // ================= FORT (S13) =================
    const fort = this.fort = new THREE.Group();
    const fGround = plane(40, 40, grassGround); fGround.rotation.x = -Math.PI / 2; fort.add(fGround);
    const fWall = box(10, 3.2, 1.2, brickWall); fWall.position.set(0, 1.6, -6); fort.add(fWall);
    [-5.4, 5.4].forEach((x) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 4.2, 12), brickWall);
      tower.position.set(x, 2.1, -6); tower.castShadow = true; fort.add(tower);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 12), new THREE.MeshLambertMaterial({ color: "#5A4630" }));
      cap.position.set(x, 4.8, -6); fort.add(cap);
    });
    const gate = box(2.0, 2.4, 0.3, woodDark); gate.position.set(0, 1.2, -5.35); fort.add(gate);
    // the flag pole and the Dutch flag that lowers through the shot.
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.5, 8), woodDark);
    pole.position.set(0, 2.75, -6); pole.castShadow = true; fort.add(pole);
    const fFlag = plane(1.5, 0.95, new THREE.MeshLambertMaterial({ map: dutchFlagTex(), side: THREE.DoubleSide }));
    fFlag.position.set(0.8, 5.0, -6); fort.add(fFlag);
    this.fortFlag = fFlag;
    // smoke puffs drifting over the wall (sprites, animated in update()).
    const smokeTex = ctex("smoke350", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, "rgba(200,200,200,0.7)"); gr.addColorStop(1, "rgba(200,200,200,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.4, depthWrite: false }));
      sp.position.set(-3 + i * 1.2, 4.5 + (i % 3) * 0.6, -6); sp.scale.set(1.6, 1.6, 1); sp.layers.set(NOINK);
      fort.add(sp); this.smokePuffs.push(sp);
      this.smokeBase.push({ x: sp.position.x, y: sp.position.y, z: sp.position.z, ph: i * 1.3, sc: 1.6, op: 0.4 });
    }
    R.add(fort);

    // ================= JUNGLE (S14) =================
    const jungle = this.jungle = new THREE.Group();
    const jGround = plane(40, 40, grassGround); jGround.rotation.x = -Math.PI / 2; jungle.add(jGround);
    // trees: palms and tall trunks around the clearing (addVeg from build.ts).
    const vegBatch = new Batch();
    const rj = rng(SEED);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rj() * 0.3, d = 6 + rj() * 8;
      const x = Math.cos(a) * d, z = -2 + Math.sin(a) * d;
      if (Math.abs(x) < 3 && Math.abs(z) < 2) continue;
      const kind = i % 3 === 0 ? "palm" : i % 3 === 1 ? "tall" : "bamboo";
      addVeg(vegBatch, kind, x, 0, z, 3.5 + rj() * 2.5, 100 + i, 0);
    }
    vegBatch.build(jungle);
    // torches: posts with a flame sprite.
    const flameTex = ctex("flame350", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 80, 6, 64, 64, 60); gr.addColorStop(0, "rgba(255,220,120,1)"); gr.addColorStop(0.5, "rgba(255,140,40,0.8)"); gr.addColorStop(1, "rgba(255,80,20,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    [[-3.5, -1], [3.5, -1.5], [0, -3]].forEach(([x, z]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 6), woodDark);
      post.position.set(x, 0.8, z); jungle.add(post);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      fl.position.set(x, 1.9, z); fl.scale.set(0.7, 1.0, 1); fl.layers.set(NOINK); jungle.add(fl);
      this.torchFlames.push(fl);
    });
    R.add(jungle);

    // ================= TIMELINE WALL (S15, S16) =================
    const timeline = this.timeline = new THREE.Group();
    const tlPlane = plane(10, 5, new THREE.MeshLambertMaterial({ map: timelineTex() }));
    tlPlane.position.set(0, 1.6, -4); timeline.add(tlPlane);
    const tlFrame = box(10.4, 5.4, 0.12, woodDark); tlFrame.position.set(0, 1.6, -4.08); timeline.add(tlFrame);
    // a warm glow over the "349" that lights up in S15.
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ color: "#FFD878", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.set(0, 2.4, -3.9); timeline.add(glow);
    this.timelineGlow = glow;
    R.add(timeline);

    // ================= HILL + FLAG (S21) =================
    const hill = this.hill = new THREE.Group();
    const hillGround = plane(40, 40, grassGround); hillGround.rotation.x = -Math.PI / 2; hill.add(hillGround);
    const mound = new THREE.Mesh(new THREE.ConeGeometry(6, 2.2, 24), grassGround);
    mound.position.set(0, 1.1, -4); mound.receiveShadow = true; hill.add(mound);
    const hPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.5, 8), woodDark);
    hPole.position.set(0, 2.25, -4); hPole.castShadow = true; hill.add(hPole);
    const hFlag = plane(1.6, 1.0, new THREE.MeshLambertMaterial({ map: indoFlagTex(), side: THREE.DoubleSide }));
    hFlag.position.set(0.85, 4.2, -4); hill.add(hFlag);
    this.hillFlag = hFlag;
    R.add(hill);

    // ================= CROWD GROUND + MURAL (S22) =================
    const crowdGround = this.crowdGround = new THREE.Group();
    const cgGround = plane(40, 40, grassGround); cgGround.rotation.x = -Math.PI / 2; crowdGround.add(cgGround);
    const mural = plane(14, 7, new THREE.MeshLambertMaterial({ map: muralTex() }));
    mural.position.set(0, 3.5, -8); crowdGround.add(mural);
    const muralFrame = box(14.4, 7.4, 0.15, woodDark); muralFrame.position.set(0, 3.5, -8.1); crowdGround.add(muralFrame);
    R.add(crowdGround);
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...focusAt(id, f)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[phase], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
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
    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc / halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    const discCol: Record<Phase, [number, number, number]> = {
      dawn: [6.0, 4.8, 3.0], day: [6.5, 6.2, 5.0], dusk: [7.0, 4.2, 1.8], grey: [1.2, 1.25, 1.35],
    };
    (this.sunDisc.material as THREE.SpriteMaterial).color.setRGB(...discCol[phase]);
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
    const discDeg = phase === "dusk" ? 2.2 : phase === "grey" ? 1.2 : phase === "day" ? 1.5 : 1.7;
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
    this.sunHalo.position.copy(this.sunDisc.position);
    const pulse = beatPulse(t);
    this.clouds.forEach((m, i) => {
      const b = this.cloudBase[i];
      m.position.x = b.x + Math.sin(t * 0.02 + i) * 6;
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[phase][i % 4];
      (m.material as THREE.MeshBasicMaterial).opacity = b.op;
    });
    // ---- environment gating: one environment per shot (plus the ship in S05) ----
    const u = glide((f - s.a) / (s.b - s.a));
    const inShots = (list: number[]) => list.includes(id);
    this.classroom.visible = inShots([1, 2, 3, 19, 20, 23, 24]);
    this.sea.visible = inShots([4]);
    this.ship.visible = inShots([4, 5]);
    this.harbor.visible = inShots([5]);
    this.market.visible = inShots([6]);
    this.charter.visible = inShots([7]);
    this.mapWall.visible = inShots([8, 10, 12, 17, 18]);
    this.palaces.visible = inShots([11]);
    this.archive.visible = inShots([9]);
    this.fort.visible = inShots([13]);
    this.jungle.visible = inShots([14]);
    this.timeline.visible = inShots([15, 16]);
    this.hill.visible = inShots([21, 22]);
    this.crowdGround.visible = inShots([22]);
    // ---- per-shot animation ----
    // S04: the ship sails x -8 -> +2 at z -6, bobbing on the swell.
    if (id === 4) {
      this.ship.position.set(-8 + 10 * u, 0.12 * Math.sin(t * 1.4), -6);
      this.ship.rotation.z = 0.02 * Math.sin(t * 0.9);
      this.shipSails.forEach((sl, i) => { sl.rotation.y = 0.05 * Math.sin(t * 0.8 + i * 1.7); });
    }
    // S05: the ship rides at anchor behind the harbor, z -10.
    if (id === 5) {
      this.ship.position.set(-6, 0.1 * Math.sin(t * 1.1), -10);
      this.ship.rotation.z = 0.015 * Math.sin(t * 0.7);
    }
    // S08: the VOC flags pop in one by one (scale 0 -> 1, staggered).
    if (id === 8) this.mapFlags.forEach((fl, i) => { const k = clamp01(u * 6 - i); fl.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1); });
    else this.mapFlags.forEach((fl) => fl.scale.set(1, 1, 1));
    // S10: the kingdom crowns appear on the map.
    this.mapCrowns.forEach((cr) => { cr.visible = id === 10; });
    // S12: only the coastal spots shade Dutch blue.
    if (id === 12) this.mapShades.forEach((sh) => { (sh.material as THREE.MeshBasicMaterial).opacity = 0.35 * smooth(u * 2); });
    else this.mapShades.forEach((sh) => { (sh.material as THREE.MeshBasicMaterial).opacity = 0; });
    // S11 palace banners wave gently.
    this.banners.forEach((b, i) => { b.rotation.y = 0.2 * Math.sin(t * 1.2 + i * 1.9); });
    // S13: the fort flag lowers from full height to half-mast.
    if (id === 13) this.fortFlag.position.y = 5.0 - 2.2 * smooth(u);
    // S13 smoke drifts up and fades with the beat pulse.
    this.smokePuffs.forEach((sp, i) => {
      const b = this.smokeBase[i];
      sp.position.y = b.y + 0.4 * Math.sin(t * 0.5 + b.ph);
      sp.position.x = b.x + 0.3 * Math.sin(t * 0.3 + b.ph);
      (sp.material as THREE.SpriteMaterial).opacity = b.op * (0.7 + 0.3 * pulse);
    });
    // S14 torch flames flicker.
    this.torchFlames.forEach((fl, i) => {
      const k = 1 + 0.15 * Math.sin(t * 9 + i * 2.4) + 0.08 * pulse;
      fl.scale.set(0.7 * k, 1.0 * k, 1);
    });
    // S15: the "349" glow lights up.
    (this.timelineGlow.material as THREE.MeshBasicMaterial).opacity = id === 15 ? 0.45 * smooth(u * 2) : 0;
    // S17/S18: the regions light up one by one, then the whole map is lit.
    if (id === 17) this.mapGlow.forEach((gl, i) => { (gl.material as THREE.MeshBasicMaterial).opacity = 0.4 * clamp01(u * 5 - i); });
    else if (id === 18) this.mapGlow.forEach((gl) => { (gl.material as THREE.MeshBasicMaterial).opacity = 0.4; });
    else this.mapGlow.forEach((gl) => { (gl.material as THREE.MeshBasicMaterial).opacity = 0; });
    // S19: the book closes: the open pages fade out, the cover scales up
    // from the spine (scale.x 0.01 -> 1, hinged at the left edge).
    if (id === 19) {
      (this.bookPages.material as THREE.MeshLambertMaterial).transparent = true;
      (this.bookPages.material as THREE.MeshLambertMaterial).opacity = 1 - smooth(u);
      this.bookCover.scale.set(Math.max(0.01, smooth(u)), 1, 1);
    } else if (id === 20) {
      (this.bookPages.material as THREE.MeshLambertMaterial).opacity = 0;
      this.bookCover.scale.set(1, 1, 1);
    } else {
      (this.bookPages.material as THREE.MeshLambertMaterial).opacity = 1;
      this.bookCover.scale.set(0.01, 1, 1);
    }
    // S20: the stamp slams down f1700-1720 and the red text appears.
    if (id === 20) {
      const k = stampPhase(f);
      this.stamp.position.y = 1.7 - 0.65 * k;
      (this.stampText.material as THREE.MeshBasicMaterial).opacity = k;
    } else {
      this.stamp.position.y = 1.7;
      (this.stampText.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    // S21: the red-and-white flag rises up the pole.
    if (id === 21) this.hillFlag.position.y = 1.2 + 3.0 * flagPhase(f);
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
