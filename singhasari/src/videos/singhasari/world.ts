// The Singhasari diorama as one three.js scene: the stone palace (candi + gapura +
// torches) north, the night cavalry plain south, the ancient-Java map table east.
// All from code (boxGeometry, cylinders, canvas-painted textures). NO GLB props anywhere.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Deterministic seeded layout (seed 20261203). Wind blows +x. Torches burn in every
// palace shot (emissive flame + glow, flickering with sin(t)).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, stoneHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, riderX, RIDER_Z, SHIP_A } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

/** ancient Java map, portrait canvas 512x1024: canvas top = north (world +z, far side),
 *  canvas right = east (world -x on screen, the camera views from the south).
 *  Sea dark blue, island parchment with mountains, ink labels.
 *  FIX batch 1 (parent score 7, video sejarah): the island used to run NORTH-SOUTH
 *  (vertical on screen) - geographically wrong. Java runs EAST-WEST, so the island
 *  is now a horizontal band across the middle of the canvas (Daha/Kediri WEST of
 *  Singhasari, Laut Jawa north, Samudra Hindia south). Sea labels are drawn LIGHT
 *  (they sit on dark sea and vanished in the dusk shot); island labels stay dark ink.
 *  SAMUDRA HINDIA sits at cy 820, not the canvas bottom, so the steep map camera
 *  (which crops the table's near edge) does not cut it off.
 *  World mapping (empirical, matches the arrow positions): x = 40 + (cx/512)*12,
 *  z = -8 + (cy/1024)*24 (pre-flip); the texture flip below mirrors both axes on screen.
 *  DAHA dot canvas (140, 520) -> world (48.7, 3.8); SINGHASARI dot (380, 520) -> (43.1, 3.8). */
const mapTex = () => {
  const t = ctex("mapJava", 512, 1024, (g, r) => {
  g.fillStyle = "#33587F"; g.fillRect(0, 0, 512, 1024);
  // faint wave marks on the sea
  g.strokeStyle = "rgba(255,255,255,0.10)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = r() * 512, y = r() * 1024;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 8, x + 44, y); g.stroke();
  }
  // island of Java: elongated blob running EAST-WEST across the middle of the canvas
  g.fillStyle = "#D6BE8A";
  g.beginPath();
  g.moveTo(30, 520);
  g.bezierCurveTo(90, 445, 180, 430, 260, 445);
  g.bezierCurveTo(340, 460, 420, 435, 482, 500);
  g.bezierCurveTo(500, 540, 460, 600, 380, 612);
  g.bezierCurveTo(300, 622, 200, 615, 120, 600);
  g.bezierCurveTo(60, 588, 20, 560, 30, 520);
  g.closePath(); g.fill();
  g.strokeStyle = "#8A6A3A"; g.lineWidth = 4; g.stroke();
  // mountain triangles along the spine
  g.fillStyle = "#8A6A3A";
  for (const [mx, my] of [[90, 480], [180, 465], [270, 478], [360, 462], [440, 482]] as const) {
    g.beginPath(); g.moveTo(mx - 20, my + 16); g.lineTo(mx, my - 20); g.lineTo(mx + 20, my + 16); g.closePath(); g.fill();
  }
  // place dots: Daha (west) + Singhasari (east)
  g.fillStyle = "#8A2A2A";
  for (const [dx, dy] of [[140, 520], [380, 520]] as const) {
    g.beginPath(); g.arc(dx, dy, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(dx, dy, 3.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#8A2A2A";
  }
  // labels: sea labels LIGHT (they sit on dark sea), island labels dark ink
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#E8E0D0"; g.font = "900 34px Arial, sans-serif";
  g.fillText("LAUT JAWA", 256, 36);
  g.fillStyle = "#1A1A1A";
  g.font = "900 30px Arial, sans-serif";
  g.fillText("DAHA", 140, 566);
  // FIX batch 1 round 3: SINGHASARI was centred at x 380 and ran to canvas x 469 -
  // inside the frame in shots 1/9 but cut at the right edge in shot 11 (the murka
  // dolly push-in tightens the frame ~30 px). Centred at x 360, 26 px, so the whole
  // word clears the right edge in every map shot (the dot stays at x 380).
  g.font = "900 26px Arial, sans-serif";
  g.fillText("SINGHASARI", 360, 566);
  g.fillStyle = "#E8E0D0"; g.font = "900 26px Arial, sans-serif";
  g.fillText("SAMUDRA HINDIA", 256, 820);
  g.font = "900 24px Arial, sans-serif";
  g.fillText("YUAN", 430, 80);
  // compass rose, top-left
  g.strokeStyle = "#E8E0D0"; g.lineWidth = 3;
  g.beginPath(); g.arc(72, 110, 34, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#8A2A2A";
  g.beginPath(); g.moveTo(72, 76); g.lineTo(80, 110); g.lineTo(72, 144); g.lineTo(64, 110); g.closePath(); g.fill();
  g.fillStyle = "#E8E0D0"; g.font = "900 22px Arial, sans-serif";
  g.fillText("U", 72, 62);
  // gold border
  g.strokeStyle = "#D9A441"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 1012);
  });
  // FIX round 1: the plane is viewed from the south, so the canvas renders 180 deg
  // rotated on screen (labels mirrored, SAMUDRA at the top). Rotate the texture.
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(-1, -1);
  t.offset.set(1, 1);
  return t;
};

/** one cartoon tree as its own group (base at local 0,0,0) */
const mkTree = (kind: VegKind, h: number, seed: number) => {
  const b = new Batch();
  addVeg(b, kind, 0, 0, 0, h, seed, 0);
  const g = new THREE.Group();
  b.build(g);
  return g;
};

/** a torch: pole + bowl + emissive flame cone + additive glow sprite.
 *  Returns the flame + glow so update() can flicker them. */
const torchTex = () => ctex("torchGlow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,180,80,0.9)"); gr.addColorStop(0.5, "rgba(255,140,40,0.35)"); gr.addColorStop(1, "rgba(255,120,20,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** painted banner: red field, gold border, gold sun emblem (reads at dusk/night). */
const bannerTex = () => ctex("bannerSing", 128, 256, (g) => {
  g.fillStyle = "#8A2A2A"; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "#D9A441"; g.lineWidth = 8; g.strokeRect(6, 6, 116, 244);
  g.fillStyle = "#D9A441";
  g.beginPath(); g.arc(64, 100, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#D9A441"; g.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath(); g.moveTo(64 + Math.cos(a) * 38, 100 + Math.sin(a) * 38);
    g.lineTo(64 + Math.cos(a) * 50, 100 + Math.sin(a) * 50); g.stroke();
  }
  g.fillStyle = "#D9A441"; g.fillRect(34, 180, 60, 10);
});
/** flame teardrop profile: narrow base, widest at one third, tapering to a
 *  curved tip. A cone reads as a neat orange triangle (parent score 7, shot 16:
 *  the fallen torch's flame was a triangle + a black blob); a lathe teardrop
 *  with a bright inner flame reads as fire. Origin at the base. */
const flameGeo = (r: number, h: number) => {
  const prof: [number, number][] = [
    [0.0, 0], [0.55, 0.06], [0.9, 0.18], [1.0, 0.32], [0.92, 0.48],
    [0.72, 0.64], [0.48, 0.78], [0.25, 0.9], [0.08, 0.97], [0.0, 1.0],
  ];
  return new THREE.LatheGeometry(prof.map(([pr, py]) => new THREE.Vector2(pr * r, py * h)), 10);
};
const mkTorch = (x: number, z: number, h = 2.2, r = 0.06, poleCol = "#4A3426", flameS = 1) => {
  const g = new THREE.Group();
  const poleM = new THREE.MeshLambertMaterial({ color: poleCol, emissive: "#3A2410" }); // FIX fix-batch-2: a warm emissive lift so the pole never reads as a black bar in the dusk shadow
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.3, h, 8), poleM);
  pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const bowlM = new THREE.MeshLambertMaterial({ color: "#A67C2E", emissive: "#4A3208" }); // FIX fix-batch-2: brass cup, not a black blob (the fallen torch's bowl read as a black disc next to the flame)
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.15, 10), bowlM);
  bowl.position.y = h + 0.05; g.add(bowl);
  const flame = new THREE.Mesh(flameGeo(0.16 * flameS, 0.55 * flameS),
    new THREE.MeshBasicMaterial({ color: "#FF9040" }));
  flame.position.y = h + 0.1; g.add(flame);
  const inner = new THREE.Mesh(flameGeo(0.09 * flameS, 0.34 * flameS),
    new THREE.MeshBasicMaterial({ color: "#FFD23E" }));
  inner.position.set(0.02, 0.05, 0.01); flame.add(inner); // child of the flame, so the flicker loop scales both together
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: torchTex(), color: new THREE.Color(1, 1, 1),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(1.6); glow.position.y = h + 0.45; glow.layers.set(NOINK);
  g.add(glow);
  g.position.set(x, 0, z);
  return { group: g, flame, glow, baseY: h + 0.1, ph: x * 1.7 + z };
};

/** a Mongol cavalry horse, dark silhouette, facing +x. Legs are pivot groups at the
 *  hip/shoulder so update() can trot them. Rider (cast Actor) sits on top.
 *  FIX round 1: body was near-black (#14141C) and vanished on the night plain;
 *  lighter brown + a red saddle blanket so each horse reads.
 *  FIX round 4: the horses STILL read as flat black silhouettes at night (the
 *  Lambert blanket caught no moonlight). Body lightened + warm emissive lift;
 *  blanket unlit cream, bigger.
 *  FIX round 5: the unlit blanket read as a flat white TABLETOP. Back to Lambert
 *  with a warm emissive (reads cream with shading, not a white slab), smaller.
 *  FIX batch 1 (parent score 6): the body STILL reads as a dark blob at night -
 *  lighten again (#4A3A3A -> #6E5646) + stronger warm emissive, so the horse
 *  silhouette (body, neck, head, legs) reads against the night plain. */
const HORSE_M = new THREE.MeshLambertMaterial({ color: "#6E5646", emissive: "#4A3428" });
const BLANKET_M = new THREE.MeshLambertMaterial({ color: "#D8C8A0", emissive: "#6A5638" });
const mkHorse = () => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.45), HORSE_M);
  body.position.set(0, 1.05, 0); body.castShadow = true; g.add(body);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.7), BLANKET_M);
  blanket.position.set(-0.05, 1.42, 0); blanket.castShadow = true; g.add(blanket);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 0.3), HORSE_M);
  neck.position.set(0.72, 1.5, 0); neck.rotation.z = -0.6; neck.castShadow = true; g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.26), HORSE_M);
  head.position.set(1.02, 1.85, 0); head.castShadow = true; g.add(head);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), HORSE_M);
  tail.position.set(-0.82, 0.9, 0); tail.rotation.z = 0.35; g.add(tail);
  const legs: THREE.Group[] = [];
  for (const [lx, lz] of [[0.55, 0.15], [0.55, -0.15], [-0.55, 0.15], [-0.55, -0.15]] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.78, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.12), HORSE_M);
    leg.position.y = -0.39; leg.castShadow = true;
    pivot.add(leg);
    g.add(pivot);
    legs.push(pivot);
  }
  return { group: g, legs };
};

/** a Mongol expedition junk, from code: long hull along +x (bow east, toward the
 *  beach), red trim, stern castle, two masts with battened red-brown sails, a flag.
 *  The hull is 12 m long so it reads as a ship (not a floating box) at 30-45 m;
 *  the sails face +/-z (south/north) so they read face-on from the southern coast
 *  cameras. Returns the group + a phase for the bobbing in update(). */
const sailTex = () => ctex("junkSail", 256, 256, (g) => {
  g.fillStyle = "#A84A30"; g.fillRect(0, 0, 256, 256);
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "rgba(0,0,0,0.18)"); grad.addColorStop(0.5, "rgba(255,255,255,0.06)"); grad.addColorStop(1, "rgba(0,0,0,0.18)");
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  // horizontal battens (the junk-sail ribs) + a darker border
  g.fillStyle = "#7A3420";
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 7);
  g.strokeStyle = "#7A3420"; g.lineWidth = 10; g.strokeRect(4, 4, 248, 248);
});
const mkJunk = (x: number, z: number, yaw: number, ph: number) => {
  const g = new THREE.Group();
  const hullM = new THREE.MeshLambertMaterial({ color: "#4A3426", emissive: "#241608" });
  const trimM = new THREE.MeshLambertMaterial({ color: "#8A2A2A", emissive: "#2E0E08" });
  const woodM = new THREE.MeshLambertMaterial({ color: "#5A4030", emissive: "#1E1208" });
  const mastM = new THREE.MeshLambertMaterial({ color: "#3A2A1A", emissive: "#120A04" });
  const sailM = new THREE.MeshLambertMaterial({ map: sailTex(), side: THREE.DoubleSide, emissive: "#3A1408", emissiveMap: sailTex() });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 2.8), hullM);
  hull.position.y = 0.9; hull.castShadow = true; g.add(hull);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(12.1, 0.3, 2.9), trimM);
  trim.position.y = 1.55; g.add(trim);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 2.2), hullM);
  bow.position.set(6.2, 1.1, 0); bow.rotation.z = -0.5; bow.castShadow = true; g.add(bow);
  const castle = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 2.4), woodM);
  castle.position.set(-4.8, 2.0, 0); castle.castShadow = true; g.add(castle);
  for (const mx of [2.0, -2.5] as const) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 8, 8), mastM);
    mast.position.set(mx, 5.6, 0); mast.castShadow = true; g.add(mast);
  }
  const mainSail = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.2), sailM);
  mainSail.position.set(2.0, 6.8, 0); mainSail.castShadow = true; g.add(mainSail);
  const foreSail = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.2), sailM);
  foreSail.position.set(-2.5, 6.2, 0); foreSail.castShadow = true; g.add(foreSail);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6),
    new THREE.MeshBasicMaterial({ color: "#C82A2A", side: THREE.DoubleSide }));
  flag.position.set(2.0, 9.9, 0); g.add(flag);
  g.position.set(x, 0.05, z);
  g.rotation.y = yaw;
  g.userData = { ph };
  return g;
};

/** a market stall, from code: wooden counter + 4 posts + sloped cloth roof +
 *  bright goods on the counter. Faces +z (toward the plaza centre) before rotY. */
const mkStall = (x: number, z: number, rotY: number, roofCol: string) => {
  const g = new THREE.Group();
  const woodM = new THREE.MeshLambertMaterial({ color: "#6B4A2A", emissive: "#241608" });
  const clothM = new THREE.MeshLambertMaterial({ color: roofCol, emissive: "#2E1408", side: THREE.DoubleSide });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.0), woodM);
  counter.position.y = 0.45; counter.castShadow = true; g.add(counter);
  for (const [px, pz] of [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), woodM);
    post.position.set(px, 1.1, pz); g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), clothM);
  roof.position.y = 2.3; roof.rotation.x = -Math.PI / 2 + 0.35; g.add(roof);
  const goodsCols = ["#C85A2E", "#7A9A3A", "#D9A441", "#8A3A5A"];
  for (let i = 0; i < 4; i++) {
    const good = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.3),
      new THREE.MeshLambertMaterial({ color: goodsCols[i] }));
    good.position.set(-0.7 + i * 0.45, 1.0, i % 2 ? -0.2 : 0.2);
    g.add(good);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return g;
};

/** a movement arrow on the map: shaft box + cone head, red, flat on the map (y 1.1).
 *  dir: +z (south), +x (east), -z (north) or -x (west). On screen (camera views from
 *  the south): +z = up, -z = down, +x = screen-left, -x = screen-right.
 *  colour defaults to Mongol red; the shot-20 power-shift arrow is gold. */
const mkArrow = (x: number, z: number, len: number, dir: "+z" | "+x" | "-z" | "-x", col = "#C82A2A") => {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0 });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(dir === "+x" || dir === "-x" ? len : 0.25, 0.06, dir === "+x" || dir === "-x" ? 0.25 : len), m);
  g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), m);
  if (dir === "+z") { head.rotation.x = Math.PI / 2; head.position.z = len / 2 + 0.4; }
  if (dir === "-z") { head.rotation.x = -Math.PI / 2; head.position.z = -len / 2 - 0.4; }
  if (dir === "+x") { head.rotation.z = -Math.PI / 2; head.position.x = len / 2 + 0.4; }
  if (dir === "-x") { head.rotation.z = Math.PI / 2; head.position.x = -len / 2 - 0.4; }
  g.add(head);
  g.position.set(x, 1.12, z);
  g.userData = { mat: m };
  return g;
};

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#3a4a72", 25, 300);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number }[] = [];
  private grassGreen: THREE.InstancedMesh; private grassDry: THREE.InstancedMesh;
  private grassBase: { x: number; z: number; ph: number; s: number }[] = [];
  private grassDryBase: { x: number; z: number; ph: number; s: number }[] = [];
  private tufts: THREE.InstancedMesh;
  private tuftBase: { x: number; z: number; ph: number; s: number }[] = [];
  private birds: THREE.Group[] = [];
  private torches: { group: THREE.Group; flame: THREE.Mesh; glow: THREE.Sprite; baseY: number; ph: number }[] = [];
  private banners: THREE.Mesh[] = [];
  private horses: { group: THREE.Group; legs: THREE.Group[] }[] = [];
  private arrowYuan: THREE.Group; private arrowKediri: THREE.Group; private arrowLeave: THREE.Group;
  private arrowPower: THREE.Group;
  private fallenCrown: THREE.Group; private fallenTorch: THREE.Group;
  private seaTex: THREE.Texture; private foam: THREE.Mesh;
  private ships: THREE.Group[] = [];
  private fort: THREE.Group;
  // ---- Majapahit site (batch 5, scene 6): the temple complex + market + ruins.
  // majapahit: visible in shots 29, 30, 32, 33, 34. market: shot 33 only.
  // ruins: shot 29 only. majaTorches flicker with this.torches but are only
  // visible in the Majapahit shots (they stand in the SE plaza, off-frame in
  // every approved shot - verified by proj_batch5.py - but hiding them outside
  // batch 5 removes all regression risk). majaBanners hang on the split gate.
  private majapahit: THREE.Group;
  private market: THREE.Group;
  private ruins: THREE.Group;
  private majaBanners: THREE.Mesh[] = [];
  private majaTorches: { group: THREE.Group; flame: THREE.Mesh; glow: THREE.Sprite; baseY: number; ph: number }[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private q = new THREE.Quaternion(); private sc = new THREE.Vector3();

  constructor() {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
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
    const discTex = () => ctex("sunDiscSing", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloSing", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = {
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
    };
    for (let i = 0; i < 24; i++) {
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.dusk[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: dark night grass + cavalry plain ----
    const b = new Batch();
    M.grass = lam("grassSing", () => ({ map: grassHD(), color: "#4A5A3A" }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // cavalry plain: packed earth, z -30..0 (dust + dry grass flecks in the texture).
    // FIX round 1: was near-black at night and filled half the cavalry frame empty.
    const plainTex = ctex("plainSing", 512, 512, (g, r) => {
      g.fillStyle = "#54432E"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = ["#55483A", "#3A3026", "#62543E", "#463A2C"][Math.floor(r() * 4)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
      }
      for (let i = 0; i < 10; i++) {
        g.strokeStyle = "rgba(70,56,36,0.5)"; g.lineWidth = 2 + r() * 2; g.beginPath();
        let x = r() * 512, y = r() * 512; g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 160; g.lineTo(x, y); }
        g.stroke();
      }
    });
    plainTex.wrapS = plainTex.wrapT = THREE.RepeatWrapping; plainTex.repeat.set(3, 2);
    const plain = new THREE.Mesh(new THREE.PlaneGeometry(100, 30), new THREE.MeshLambertMaterial({ map: plainTex }));
    plain.rotation.x = -Math.PI / 2; plain.position.set(0, 0.02, -15); plain.receiveShadow = true;
    R.add(plain);
    // dry grass tufts across the cavalry plain foreground, so the bottom of shot 2
    // is textured ground, not an empty dark band. FIX batch 1 (parent score 6).
    // Kept OUT of the riders' lane: z -22..-14 (the visible ground in shot 2 starts
    // at z ~-24, the horses stand at z -13.8..-11.5; the near tufts sit low in the
    // frame, well below the horses), x -30..-12 (the view axis sweeps x -24..-15
    // as the camera tracks +x).
    // FIX batch 1 round 2: the first tufts read as BLACK THORNS, not dry grass -
    // the thin Lambert cones caught almost no moonlight. Lighter colour + a warm
    // emissive lift so they read as dry grass silhouettes, and shorter (0.5-0.9)
    // so the near ones do not loom over the frame bottom.
    {
      const tuftM = new THREE.MeshLambertMaterial({ color: "#9A8A4A", emissive: "#4A3A18" });
      const tuftGeo = new THREE.ConeGeometry(0.14, 1.0, 4);
      tuftGeo.translate(0, 0.5, 0);
      const tufts = new THREE.InstancedMesh(tuftGeo, tuftM, 140);
      const tr = rng(SEED + 4242);
      const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler();
      for (let i = 0; i < 140; i++) {
        const x = -30 + tr() * 18, z = -22 + tr() * 8;
        const s = 0.5 + tr() * 0.4;
        e4.set(0, tr() * Math.PI, (tr() - 0.5) * 0.3);
        q4.setFromEuler(e4);
        m4.compose(new THREE.Vector3(x, 0, z), q4, new THREE.Vector3(s, s, s));
        tufts.setMatrixAt(i, m4);
      }
      tufts.instanceMatrix.needsUpdate = true;
      tufts.castShadow = false; tufts.receiveShadow = false;
      R.add(tufts);
    }

    // ---- palace: stone candi terraces + shrine + gapura gate + walls + throne ----
    const stoneM = lam("stonePalace", () => ({ map: stoneHD(), color: "#B8A888" }));
    const stoneDarkM = lam("stoneDark", () => ({ map: stoneHD("stoneDarkSing"), color: "#9A8A72" }));
    // three terraces, base z 14..24, centred x 0
    b.add(boxGeo(V(-8, 0, 14), V(8, 1.2, 24), 0), stoneM);
    b.add(boxGeo(V(-6, 1.2, 15), V(6, 2.4, 23), 0), stoneM);
    b.add(boxGeo(V(-4, 2.4, 16), V(4, 3.6, 22), 0), stoneM);
    // shrine on top: dark stone chamber + stepped pyramid roof
    b.add(boxGeo(V(-2, 3.6, 17), V(2, 6.1, 21), 0), stoneDarkM);
    b.add(boxGeo(V(-2.4, 6.1, 16.6), V(2.4, 6.7, 21.4), 0), stoneDarkM);
    b.add(boxGeo(V(-1.8, 6.7, 17.2), V(1.8, 7.2, 20.8), 0), stoneDarkM);
    b.add(boxGeo(V(-1.2, 7.2, 17.8), V(1.2, 7.6, 20.2), 0), stoneDarkM);
    // shrine doorway: carved wooden door (planks + iron bands + gold studs) with a
    // warm slit of lamplight down the middle - the old flat dark quad read as a hole.
    // FIX batch 1 (parent score 7/8): the dark door panel in shots 3/5/6/7/8 had no depth.
    const doorTex = ctex("doorWood", 128, 256, (g) => {
      g.fillStyle = "#3A2418"; g.fillRect(0, 0, 128, 256);
      g.fillStyle = "#2E1C10";
      for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 3, 256);
      g.strokeStyle = "rgba(200,160,90,0.25)"; g.lineWidth = 2;
      for (let x = 16; x < 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
      g.fillStyle = "#1A1A1A";
      g.fillRect(0, 60, 128, 10); g.fillRect(0, 186, 128, 10);
      g.fillStyle = "#D9A441";
      for (const [sx, sy] of [[16, 36], [64, 36], [112, 36], [16, 128], [64, 128], [112, 128], [16, 220], [64, 220], [112, 220]] as const) {
        g.beginPath(); g.arc(sx, sy, 4, 0, Math.PI * 2); g.fill();
      }
      const grad = g.createLinearGradient(58, 0, 70, 0);
      grad.addColorStop(0, "rgba(255,144,64,0)");
      grad.addColorStop(0.5, "rgba(255,144,64,0.55)");
      grad.addColorStop(1, "rgba(255,144,64,0)");
      g.fillStyle = grad; g.fillRect(58, 0, 12, 256);
    });
    const doorM = lam("shrineDoor", () => ({ map: doorTex, side: THREE.DoubleSide }));
    b.add(quad(V(-0.9, 3.6, 16.98), V(0.9, 3.6, 16.98), V(0.9, 5.4, 16.98), V(-0.9, 5.4, 16.98)), doorM);
    // stairs from the ground to the first terrace, x -1.5..1.5, z 10.5..14.
    // FIX round 1: the steps were floating slabs ascending AWAY from the terrace
    // (the top step read as a bench occluding the king / Mengchi). Full-height
    // steps now, ascending from the yard (z 10.5) to the terrace top (z 14, y 1.2).
    for (let i = 0; i < 4; i++) {
      const sy = i * 0.3, sz = 10.5 + i * 0.9 + 0.9;
      b.add(boxGeo(V(-1.5, 0, sz - 0.9), V(1.5, sy + 0.3, sz), 0), stoneM);
    }
    // stone walkway from the gate (z 10) south across the yard to the plain (z -12),
    // x -1.5..1.5: eight slabs with small gaps, so the foreground of shots 4/5 is
    // paved stone instead of empty grass. FIX batch 1 (parent score 7/8).
    for (let i = 0; i < 8; i++) {
      const sz = 10 - i * 2.75 - 2.75;
      b.add(boxGeo(V(-1.5, 0, sz), V(1.5, 0.08, sz + 2.6), 0), stoneM);
    }
    // dirt road under the march lane (shot 13): the army marches on a worn track,
    // not bare ground. FIX fix-batch-2 (parent score 6): the foreground of shot 13
    // was a bare dark void. A lighter dirt strip (z -8..-4, x -25..15) + scattered
    // stones along its edges gives the foreground something to look at.
    const roadM = lam("dirtRoad", () => ({ color: "#7A5A38" }));
    b.add(boxGeo(V(-25, 0, -8), V(15, 0.04, -4), 0), roadM);
    const stoneR = rng(SEED + 77);
    for (let i = 0; i < 14; i++) {
      const sx = -22 + stoneR() * 34;
      const sz = stoneR() < 0.5 ? -7.9 + stoneR() * 0.5 : -4.5 + stoneR() * 0.5;
      const s = 0.1 + stoneR() * 0.15;
      b.add(boxGeo(V(sx - s / 2, 0, sz - s / 2), V(sx + s / 2, s * 0.6, sz + s / 2), 0), stoneM);
    }
    // throne on the first terrace (y 1.2), at (0, 1.2, 14.2..15.0): seat + tall back, red cushion.
    // FIX round 1: it was at z 16.4..17.6, buried inside terrace 2/3, never visible.
    // FIX batch 3: the throne read as a dark stone block merged with the wall, so
    // it gets a gold top rail + gold seat-front edge (unlit gold, reads at night)
    // and a brighter red cushion, so it reads as a throne at a glance.
    b.add(boxGeo(V(-0.8, 1.2, 14.2), V(0.8, 1.7, 15.0), 0), stoneDarkM);
    b.add(boxGeo(V(-0.8, 1.7, 14.7), V(0.8, 3.3, 15.0), 0), stoneDarkM);
    const throneGoldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
    b.add(boxGeo(V(-0.85, 3.3, 14.65), V(0.85, 3.48, 15.05), 0), throneGoldM);
    b.add(boxGeo(V(-0.85, 1.55, 14.15), V(0.85, 1.7, 14.28), 0), throneGoldM);
    const cushionM = lam("cushion", () => ({ color: "#B03A30" }));
    b.add(boxGeo(V(-0.7, 1.7, 14.3), V(0.7, 1.85, 14.9), 0), cushionM);
    // gapura gate: two pillars + lintel + stepped roof, at z 10
    b.add(boxGeo(V(-4, 0, 9.5), V(-3, 5, 10.5), 0), stoneM);
    b.add(boxGeo(V(3, 0, 9.5), V(4, 5, 10.5), 0), stoneM);
    b.add(boxGeo(V(-4.5, 4.8, 9.5), V(4.5, 5.6, 10.5), 0), stoneM);
    b.add(boxGeo(V(-3.6, 5.6, 9.7), V(3.6, 6.2, 10.3), 0), stoneDarkM);
    b.add(boxGeo(V(-2.6, 6.2, 9.8), V(2.6, 6.7, 10.2), 0), stoneDarkM);
    // low stone walls around the palace yard
    b.add(boxGeo(V(-16, 0, 10), V(-14, 2, 28), 0), stoneM);
    b.add(boxGeo(V(14, 0, 10), V(16, 2, 28), 0), stoneM);
    b.add(boxGeo(V(-16, 0, 26), V(16, 2, 28), 0), stoneM);
    // red banners hanging from the gate lintel, waving in update().
    // FIX round 1: Lambert red read as a black void at dusk/night (south face unlit).
    // Painted canvas texture + unlit material so the banner always reads red + gold.
    const bannerM = new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide });
    // FIX round 3b: banners were at x ±2, and from the east-side envoy/scar cameras
    // the banner hung directly in front of the king, hiding his crown. Moved out
    // to ±4 so the king (x 0) is clear of them from every batch-1 camera.
    // FIX batch 1 round 2: at ±3.2 the right banner was occluded by the right gate
    // pillar from the diagonal attack camera (a yellow sliver at the frame edge).
    // Moved out to ±4.2, clear of the pillars (x ±4) from every batch-1 camera,
    // and the attack cameras were pulled back + centred on the gate (see story.ts).
    for (const bx of [-4.2, 4.2]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), bannerM);
      ban.position.set(bx, 3.6, 9.4);
      R.add(ban); this.banners.push(ban);
    }
    // torches: flanking the gate, the terrace, and the map table
    // (map torches on the table's NORTH edge, so they read in the map shots)
    for (const [tx, tz] of [[-5, 9], [5, 9], [-13, 12], [13, 12], [-5, 20], [5, 20], [38, 16], [54, 16]] as const) {
      const t = mkTorch(tx, tz);
      R.add(t.group); this.torches.push(t);
    }
    // ---- fallen torch on the terrace (shots 16-17): Kertanegara's torch drops as
    // he falls, still burning on the terrace floor. mkTorch builds the pole along
    // +Y from the group origin, so rotating z by ~86 deg lays it on its side.
    // FIX fix-batch-2 (parent score 7): the old torch was a 2.2 m pole that read as
    // a long black bar across the frame, with a neat orange triangle for a flame.
    // Now: a SHORT (1.2 m) THICK wooden pole (brown #6B4A2A, not black), a BIGGER
    // flame (1.5x), lying DIAGONALLY across the terrace floor (rotation.y 0.5) so
    // it reads as a dropped torch, not a bar. The flame is counter-rotated to
    // point straight up (a rotation around Y never tilts a vertical cone, so the
    // counter-rotation still works with the diagonal lay). It joins this.torches
    // so the flicker loop keeps its flame alive (the loop sets scale, not
    // rotation, so the counter-rotation persists).
    const ft = mkTorch(1.8, 13.2, 1.2, 0.10, "#9A7A52", 1.5); // FIX fix-batch-2: light wood, so the fallen pole reads as wood, not a black bar (shot 17: the dark pole read as a black bar across the frame edge). Origin x 2.2 -> 1.8 so the flame sits fully inside the shot-16 frame instead of being half cut by the left edge (the new teardrop flame sits on the bowl, 0.46 m west of where the old cone centre was).
    ft.group.rotation.set(0, 0.5, 1.5);
    ft.flame.rotation.z = -1.5;
    ft.group.position.set(1.8, 1.28, 13.2); // FIX fix-batch-2: x 2.2 -> 1.8 (must match the mkTorch origin above - this line used to silently override it, so the flame stayed half cut by the left edge in shot 16)
    ft.group.visible = false;
    R.add(ft.group); this.torches.push(ft); this.fallenTorch = ft.group;
    // ---- fallen crown on the terrace floor (shot 17): the empty throne beat.
    // Gold band + 5 spikes + one red gem, lying on the TOP STEP in front of the
    // throne, so the throne + crown tell the story with no characters in frame.
    // FIX fix-batch-2 (parent score 7): the old crown read as a yellow blob/coin -
    // it was tipped 83 deg around X, so from the south camera the spikes pointed
    // AT the camera and overlapped the band. Now it sits nearly UPRIGHT (tipped
    // only 20 deg back, spikes pointing UP) with a BIGGER band (r 0.20) + TALLER
    // spikes (0.30) + stronger emissive, so the ring-with-points silhouette reads
    // as a crown at a glance. Scale 1.8, centre of the top step, clear of the
    // fallen torch pole (the pole's west end stops ~1 m short of the crown).
    const crown = new THREE.Group();
    const goldM = new THREE.MeshLambertMaterial({ color: "#D4A017", emissive: "#B07A18" });
    const gemM = new THREE.MeshLambertMaterial({ color: "#C0392B", emissive: "#4A0F08" });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.13, 16), goldM);
    band.castShadow = true; crown.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.30, 6), goldM);
      spike.position.set(Math.cos(a) * 0.20, 0.17, Math.sin(a) * 0.20);
      spike.castShadow = true; crown.add(spike);
    }
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), gemM);
    gem.position.set(0, 0.02, 0.20); crown.add(gem);
    crown.rotation.set(0.35, 0.4, 0.15);
    crown.position.set(0.1, 1.38, 13.3);
    crown.scale.setScalar(1.8);
    crown.visible = false;
    R.add(crown); this.fallenCrown = crown;
    b.build(R);

    // ---- ancient-Java map table: stone table + parchment map plane on top ----
    const tableM = lam("mapTable", () => ({ map: stoneHD(), color: "#7A6A52" }));
    const b2 = new Batch();
    b2.add(boxGeo(V(39, 0, -9), V(53, 1.0, 17), 0), tableM);
    b2.add(boxGeo(V(38.5, 0, -9.5), V(53.5, 0.25, 17.5), 0), tableM);
    b2.build(R);
    const mapTexture = mapTex();
    const mapPlane = new THREE.Mesh(new THREE.PlaneGeometry(12, 24),
      // FIX batch 1: the dusk sun sits low (el 18), so the horizontal map plane gets
      // little light and the labels vanished in shot 11. A warm emissive lift (same
      // texture as emissiveMap, so the parchment lifts more than the dark sea) keeps
      // the map readable in dusk without changing the night shots.
      new THREE.MeshLambertMaterial({ map: mapTexture, emissive: new THREE.Color("#33261A"), emissiveMap: mapTexture }));
    mapPlane.rotation.x = -Math.PI / 2;
    mapPlane.position.set(46, 1.03, 4);
    mapPlane.receiveShadow = true;
    R.add(mapPlane);
    // movement arrows on the map (opacity animated in update()).
    // FIX batch 1: the map was redrawn (island now runs EAST-WEST), so every arrow
    // moves to the new label/dot positions. Screen geography (camera views from the
    // south): +z = up (north), -z = down (south), +x = screen-left, -x = screen-right.
    // Yuan arrow: from the YUAN label (screen top-right) DOWN to the island's north
    // coast (shot 1 + shot 11). Kediri arrow: Daha -> Singhasari, eastward on screen
    // (shot 12, batch 2). Leave arrow: from the island NORTH back toward Yuan
    // (shot 28, batch 4; the Mongols sail home to China, so it points +z / up-screen).
    this.arrowYuan = mkArrow(41.9, 10, 7.5, "-z");
    this.arrowKediri = mkArrow(45.9, 3.8, 2.8, "-x");
    // FIX fix-batch-4 (parent score 7): the leave arrow's head sat on the YUAN
    // label (head centre z 13.9, label z 13.84..14.41 - it read "Y[N]N"). The
    // whole arrow moves 1.5 m south (origin z 10 -> 8.5): the tail now starts
    // on the island's north coast and the head stops at z 12.4, ~1 m clear of
    // the label. Length unchanged (7), so the arrow still reads long.
    this.arrowLeave = mkArrow(42, 8.5, 7, "+z");
    R.add(this.arrowYuan, this.arrowKediri, this.arrowLeave);

    // ---- cavalry horses: 4 dark silhouettes, staggered, visible in shot 2 only ----
    for (let i = 0; i < 4; i++) {
      const h = mkHorse();
      h.group.visible = false;
      R.add(h.group);
      this.horses.push(h);
    }

    // ---- the Java coast (batch 3, scene 4): sea + sand beach + 3 Mongol junks ----
    // Layout (west of the plain, so the palace stays out of the coast shots):
    // sea x -400..-52 (y 0.05), sand beach x -52..-34, z -28..18 (y 0.03), wet band
    // x -54..-50 (y 0.04), foam strip on the waterline x -52.5 (y 0.06). The beach
    // stops at x -34 so the shot-2 cavalry lane (riders never west of x -31.75)
    // stays on the plain. Ships anchor 8-22 m offshore, bow east toward the beach.
    const seaTex = ctex("seaJava", 512, 512, (g, r) => {
      g.fillStyle = "#2E5A7A"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 90; i++) {
        const x = r() * 512, y = r() * 512;
        g.strokeStyle = r() < 0.6 ? "rgba(120,170,210,0.35)" : "rgba(255,255,255,0.10)";
        g.lineWidth = 2 + r() * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 9, x + 48, y); g.stroke();
      }
      for (let i = 0; i < 40; i++) {
        const x = r() * 512, y = r() * 512;
        g.strokeStyle = "rgba(20,50,80,0.4)"; g.lineWidth = 3 + r() * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 26, y + 8, x + 52, y); g.stroke();
      }
    });
    seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(10, 10);
    this.seaTex = seaTex;
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(348, 400),
      new THREE.MeshLambertMaterial({ map: seaTex, color: "#9AB8CC" }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(-226, 0.05, 0); sea.receiveShadow = true;
    R.add(sea);
    const sandTex = ctex("sandJava", 256, 256, (g, r) => {
      g.fillStyle = "#C2A878"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = ["#A8885A", "#D8C098", "#8A6A48"][Math.floor(r() * 3)];
        g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
      }
      for (let i = 0; i < 24; i++) {
        g.fillStyle = "#8A6A48";
        g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 3, 0, Math.PI * 2); g.fill();
      }
    });
    sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(3, 3);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(18, 46),
      new THREE.MeshLambertMaterial({ map: sandTex }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(-43, 0.03, -5); sand.receiveShadow = true;
    R.add(sand);
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(4, 46),
      new THREE.MeshLambertMaterial({ color: "#8A6A48" }));
    wet.rotation.x = -Math.PI / 2; wet.position.set(-52, 0.04, -5); wet.receiveShadow = true;
    R.add(wet);
    const foamM = new THREE.MeshBasicMaterial({ color: "#E8F0F8", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 46), foamM);
    foam.rotation.x = -Math.PI / 2; foam.position.set(-52.5, 0.06, -5);
    foam.layers.set(NOINK);
    R.add(foam); this.foam = foam;
    // three junks at anchor, staggered in depth so the wide coast shot reads as a fleet.
    // Ship A sits directly offshore of the landing lane (z -5), so in shot 19 it
    // stands on the same axis as the wading soldiers (due west of them).
    // FIX batch 3: ship A was at (-56, -5), so its bow (x -48.9) stood over the
    // wading soldiers at x -50; moved to (-60, -5) so the bow clears them by ~3 m.
    // Ship C was at (-70, -16) and its stern was cut at the right edge of shot 18;
    // moved to (-68, -15) so the whole stern reads.
    // FIX shot 19 (2026-12-03): mast top + main sail tip were cut at the top
    // edge (sy -0.144 at f1515); camera pullback 2 m did NOT fix it (sy -0.057,
    // soldiers shrank to ~20%), so the pullback was reverted and ship A moved
    // WEST to (-73, -5) instead (delta 13, smallest shift with mast sy >= 0.07
    // at f1470/f1515/f1559, soldiers ~25% at f1515). Bow now ~18 m west of the
    // soldiers' start, no collision. NOTE: the deck crew in shot 18 is computed
    // from SHIP_A in cast.ts (deckCrew18: fixed local offsets along the keel,
    // rotated by the ship yaw), so the crew follows the ship wherever it moves.
    // FIX shot 27 (2026-12-03): ship C's sails were INVISIBLE in the retreat
    // shot - from the due-west retreat camera, ship C (z -15, north of the lane)
    // sits at an angle where its sail plane is almost exactly edge-on (the
    // sail's projected width is ~3% of 4.6 m, ~6 px). Rotating the ship to yaw
    // -0.45 turns the sails ~25% toward the camera, so they read as a strip
    // like ships A/B. Shot 18 checked: the sail still reads ~73% wide from
    // the coast camera and the stern stays inside the right edge.
    for (const [sx, sz, yaw, ph] of [[SHIP_A.x, SHIP_A.z, SHIP_A.yaw, 0], [-64, 3, 0.1, 2.1], [-68, -15, -0.45, 4.2]] as const) {
      const ship = mkJunk(sx, sz, yaw, ph);
      R.add(ship); this.ships.push(ship);
    }
    // power-shift arrow on the map (shot 20): gold, Singhasari -> Daha (the seat of
    // power moves west after the fall). Same centre/length as the Kediri arrow, but
    // pointing +x (east on screen = toward Daha, the west dot) instead of -x.
    this.arrowPower = mkArrow(45.9, 3.8, 2.8, "+x", "#D9A441");
    R.add(this.arrowPower);

    // ---- Kali Mas river (batch 4, shot 25): the Brantas tributary past Daha ----
    // A water strip running north-south at x 26..34, z -20..32 (8 m wide, 52 m
    // long), so the duel on the west bank (x ~22) has the river glinting behind
    // it and the Daha fort beyond the river to the north-east. The river plane
    // sits at y 0.05 (same as the sea, above the cavalry plain at y 0.02), so it
    // never z-fights the plain. Trees/bushes/grass are kept out of the strip
    // (inCoastClear + clearPath), so no blade or trunk stands in the water.
    // FIX fix-batch-4 (parent score 6): the river read as a flat dark slab, not
    // water - the horizontal plane catches little dusk sun and the #2E5A7A base
    // went near-black. Lighter base + brighter wave strokes + a cool emissive
    // lift (same trick as the map's warm emissive lift) so it reads as a river.
    const riverTex = ctex("riverKaliMas", 256, 256, (g, r) => {
      g.fillStyle = "#3D6E8C"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        const x = r() * 256, y = r() * 256;
        g.strokeStyle = r() < 0.6 ? "rgba(150,200,235,0.55)" : "rgba(255,255,255,0.22)";
        g.lineWidth = 2 + r() * 3;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 7, x + 38, y); g.stroke();
      }
    });
    riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping; riverTex.repeat.set(1, 6);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(8, 52),
      new THREE.MeshLambertMaterial({ map: riverTex, color: "#B8D0E0", emissive: "#24404F", emissiveMap: riverTex }));
    river.rotation.x = -Math.PI / 2; river.position.set(30, 0.05, 6); river.receiveShadow = true;
    R.add(river);

    // ---- Daha / Kediri fort (batch 4, shot 25 only) ----
    // The siege target: a stone wall (x 38..52, z 40..42, 3.5 m high) with two
    // square towers (6 m) and a gate (x 44..47) + a red banner, facing
    // south-west toward the river and the duel. The fort sits at z 34..42 so it
    // stays OUT of the approved map shots: the map camera looks down at -41.8
    // deg, so ground at z < ~32 near x 40-50 peeks into the top of the map
    // frame (verified in scripts/proj_batch4.py); at z 34+ the wall base sits
    // at or above the frame's top edge. It is its own group, visible ONLY in
    // shot 25 (update()), so no other shot's background changes.
    const fort = new THREE.Group();
    const fb = new Batch();
    fb.add(boxGeo(V(38, 0, 40), V(44, 3.5, 42), 0), stoneM);
    fb.add(boxGeo(V(47, 0, 40), V(52, 3.5, 42), 0), stoneM);
    fb.add(boxGeo(V(44, 0, 40), V(45, 4.5, 41), 0), stoneDarkM);
    fb.add(boxGeo(V(46, 0, 40), V(47, 4.5, 41), 0), stoneDarkM);
    fb.add(boxGeo(V(44, 4.5, 40), V(47, 5.2, 41), 0), stoneDarkM);
    fb.add(boxGeo(V(38, 0, 35), V(42, 6, 39), 0), stoneM);
    fb.add(boxGeo(V(37.5, 6, 34.5), V(42.5, 7, 39.5), 0), stoneDarkM);
    fb.add(boxGeo(V(48, 0, 35), V(52, 6, 39), 0), stoneM);
    fb.add(boxGeo(V(47.5, 6, 34.5), V(52.5, 7, 39.5), 0), stoneDarkM);
    fb.build(fort);
    const fortBanner = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), bannerM);
    fortBanner.position.set(45.5, 3.2, 39.9);
    fort.add(fortBanner);
    fort.visible = false;
    R.add(fort); this.fort = fort;

    // ---- Majapahit temple complex (batch 5, scene 6): the new kingdom ----
    // Location (ENVIRONMENT_BIBLE's x -40..-10, z -30..-15 is UNUSABLE: it sits
    // in the shot-2 cavalry camera corridor and in shot 23's camera corridor,
    // and would regress approved shot 2 the same way the Tarik cluster did).
    // The site stands SOUTH-EAST instead: plaza x 35..58, z -46..-12, east of
    // the Kali Mas (x 26..34), south of the map table (x 39..53, z -9..17),
    // facing south: a candi bentar (split gate, NO lintel) at z -30, terraces
    // rising north to z -16, shrine on top. Verified by projection
    // (scripts/proj_batch5.py): the whole site + its torches are off-frame in
    // every approved shot (map cameras look north from z -14, so the site is
    // behind them; the turn camera's half-fov misses the site by ~20 deg).
    // Red brick, not the Singhasari palace's grey stone, so the new kingdom
    // reads as a different place. Its own group, visible only in shots
    // 29, 30, 32, 33, 34, so no other shot's background changes.
    const brickM = lam("brickMaja", () => ({ map: stoneHD(), color: "#C06A44" }));
    const brickDarkM = lam("brickMajaDark", () => ({ map: stoneHD("stoneDarkSing"), color: "#A85A3A" }));
    const plazaM = lam("plazaMaja", () => ({ map: stoneHD(), color: "#9A8A72" }));
    const majaGoldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
    const majapahit = new THREE.Group();
    const mb = new Batch();
    // plaza paving, x 35..58, z -46..-12 (y 0..0.05, above the plain at y 0.02)
    mb.add(boxGeo(V(35, 0, -46), V(58, 0.05, -12), 0), plazaM);
    // main candi: three red-brick terraces rising north (T1 z -23..-15, T2 -22..-16,
    // T3 -21..-17), gold trim on each terrace's south edge (reads at dusk)
    mb.add(boxGeo(V(41, 0, -23), V(51, 1.2, -15), 0), brickM);
    mb.add(boxGeo(V(41, 1.2, -23), V(51, 1.32, -22.85), 0), majaGoldM);
    mb.add(boxGeo(V(43, 1.2, -22), V(49, 2.4, -16), 0), brickM);
    mb.add(boxGeo(V(43, 2.4, -22), V(49, 2.52, -21.85), 0), majaGoldM);
    mb.add(boxGeo(V(44.5, 2.4, -21), V(47.5, 3.6, -17), 0), brickM);
    mb.add(boxGeo(V(44.5, 3.6, -21), V(47.5, 3.72, -20.85), 0), majaGoldM);
    // shrine on top: dark-brick chamber + stepped pyramid roof, door on the south face
    mb.add(boxGeo(V(45, 3.6, -20), V(47, 6.1, -18), 0), brickDarkM);
    mb.add(boxGeo(V(44.6, 6.1, -20.4), V(47.4, 6.7, -17.6), 0), brickDarkM);
    mb.add(boxGeo(V(45.2, 6.7, -19.8), V(46.8, 7.2, -18.2), 0), brickDarkM);
    mb.add(boxGeo(V(45.6, 7.2, -19.4), V(46.4, 7.6, -18.6), 0), brickDarkM);
    // candi bentar (split gate) at z -30: two stepped halves with a 3 m gap between
    // them (x 44.5..47.5), NO lintel - the Majapahit split gate, so the shrine shows
    // cleanly through the gap instead of being cut by a lintel bar. The steps recede
    // on the outer side; the inner faces stay vertical to frame the gap.
    // FIX v1 stills (shots 29/32/34): the 6 m tall halves DOMINATED the wide shots
    // (31% of frame height, the temple read small and dark behind them). Lowered
    // to 4.5 m and narrowed to 2 m wide, so the shrine (7.6 m) stands taller than
    // the gate in frame and the temple becomes the subject.
    mb.add(boxGeo(V(42.5, 0, -31), V(44.5, 1.5, -29), 0), brickM);
    mb.add(boxGeo(V(42.7, 1.5, -30.7), V(44.5, 3.0, -29.3), 0), brickM);
    mb.add(boxGeo(V(42.9, 3.0, -30.4), V(44.5, 4.5, -29.6), 0), brickDarkM);
    mb.add(boxGeo(V(47.5, 0, -31), V(49.5, 1.5, -29), 0), brickM);
    mb.add(boxGeo(V(47.5, 1.5, -30.7), V(49.3, 3.0, -29.3), 0), brickM);
    mb.add(boxGeo(V(47.5, 3.0, -30.4), V(49.1, 4.5, -29.6), 0), brickDarkM);
    mb.add(boxGeo(V(44.2, 4.5, -30.3), V(44.5, 4.9, -29.7), 0), majaGoldM);
    mb.add(boxGeo(V(47.5, 4.5, -30.3), V(47.8, 4.9, -29.7), 0), majaGoldM);
    // side shrines: two small stepped candi flanking the main one (x 36..40, 52..56)
    mb.add(boxGeo(V(36, 0, -24), V(40, 1.0, -18), 0), brickM);
    mb.add(boxGeo(V(37, 1.0, -23), V(39, 2.0, -19), 0), brickM);
    mb.add(boxGeo(V(37.5, 2.0, -22.5), V(38.5, 4.5, -19.5), 0), brickDarkM);
    mb.add(boxGeo(V(37.2, 4.5, -22.8), V(38.8, 5.0, -19.2), 0), brickDarkM);
    mb.add(boxGeo(V(52, 0, -24), V(56, 1.0, -18), 0), brickM);
    mb.add(boxGeo(V(53, 1.0, -23), V(55, 2.0, -19), 0), brickM);
    mb.add(boxGeo(V(53.5, 2.0, -22.5), V(54.5, 4.5, -19.5), 0), brickDarkM);
    mb.add(boxGeo(V(53.2, 4.5, -22.8), V(54.8, 5.0, -19.2), 0), brickDarkM);
    // low plaza stones in the south plaza (visible in shots 29/32/33/34): they
    // break up the empty paving in the wide shots' foreground. Placed clear of
    // the ruins (x 43..49.2, z -41..-35.8, shot 29 only), the market stalls
    // (counters x 42..44 / 48..50 at z -36, x 43.5..45.5 / 46.5..48.5 at z -42,
    // shot 33) and the centre aisle, so no shot's staging collides with them.
    // Behind the shot-30 camera (z -34), so invisible in the coronation.
    mb.add(boxGeo(V(42.8, 0, -40.5), V(43.8, 0.6, -39.5), 0), stoneM);
    mb.add(boxGeo(V(48.5, 0, -40), V(49.5, 0.5, -39), 0), stoneM);
    mb.build(majapahit);
    // shrine door: carved wood with a warm light slit, on the shrine's south face
    // (z -20, same doorM as the Singhasari shrine, reusing the palace's door texture)
    majapahit.add(new THREE.Mesh(quad(V(45.6, 3.6, -20.02), V(46.4, 3.6, -20.02), V(46.4, 5.2, -20.02), V(45.6, 5.2, -20.02)), doorM));
    // red banners on the gate halves' south faces, flanking the gap (centred on
    // the narrowed halves: x 43.5 / 48.5, FIX v1 stills)
    for (const bx of [43.5, 48.5]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), bannerM);
      ban.position.set(bx, 3.4, -31.05);
      majapahit.add(ban); this.majaBanners.push(ban);
    }
    majapahit.visible = false;
    R.add(majapahit); this.majapahit = majapahit;
    // Majapahit torches: gate flanks, terrace corners, plaza south corners.
    // They flicker with this.torches but are only visible in the Majapahit shots.
    for (const [tx, tz] of [[42, -28], [50, -28], [41, -15], [51, -15], [36, -34], [56, -34]] as const) {
      const t = mkTorch(tx, tz);
      R.add(t.group); this.torches.push(t); this.majaTorches.push(t);
    }
    // ---- ruins (batch 5, shot 29 only): the old order in the foreground ----
    // Grey stone (Singhasari-era), NOT the new red brick: two broken standing
    // pillars flanking the axis + a fallen column lying across the foreground +
    // rubble blocks. Low (max 1.8 m) and clear of the centre sightline, so the
    // temple shows through above them as the camera cranes up.
    const ruins = new THREE.Group();
    const rb = new Batch();
    // FIX checker round 1: the pillars stood at x 43.2..44.0 / 48.0..48.8, so
    // their tops projected to sx 0.04/0.96 - half cut by the frame edges.
    // Moved 0.7 m toward the axis (centres x 44.3/47.7, sx ~0.17/0.83).
    // FIX v1 stills: the two pillars + the straight fallen column formed a
    // gate-like rectangle (a second gate in the foreground) and the lone rubble
    // block read as a floating cube. Rebuilt asymmetric: the right pillar is
    // shorter (1.0 m) and set further east/north, and the fallen column is now
    // a DIAGONAL rotated mesh (17 deg, ends clear of both pillars), so the ruins
    // read as scattered rubble, not a frame.
    rb.add(boxGeo(V(43.9, 0, -41), V(44.7, 1.8, -40.2), 0), stoneDarkM);
    rb.add(boxGeo(V(47.6, 0, -41.5), V(48.3, 1.0, -40.8), 0), stoneDarkM);
    rb.add(boxGeo(V(43, 0, -38.5), V(43.7, 0.6, -37.8), 0), stoneM);
    rb.add(boxGeo(V(48.5, 0, -38.5), V(49.2, 0.5, -37.9), 0), stoneM);
    rb.add(boxGeo(V(45.5, 0, -36.5), V(46.3, 0.7, -35.8), 0), stoneM);
    rb.build(ruins);
    // diagonal fallen column: a rotated box (boxGeo has no rotation param), so
    // it reads as a shattered piece, not a horizontal beam. 3.0 m long, centre
    // (46.3, 0.275, -39.8), rotY 0.3: ends at (44.87, -40.24) / (47.73, -39.36),
    // clear of both pillars, the plaza stones and the rubble blocks.
    const fallenCol = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 0.8), stoneDarkM);
    fallenCol.position.set(46.3, 0.275, -39.8);
    fallenCol.rotation.y = 0.3;
    ruins.add(fallenCol);
    ruins.visible = false;
    R.add(ruins); this.ruins = ruins;
    // ---- market (batch 5, shot 33 only): stalls + goods in the south plaza ----
    // Four stalls flanking the centre aisle (x 44..48 stays clear so the temple
    // shows through), roofs in alternating red/ochre, bright goods on the counters.
    const market = new THREE.Group();
    // FIX checker round 1: the stalls stood at x 42/50 (z -36) and 43/49
    // (z -42), lateral ±4 m / ±3 m - outside the narrow 9:16 frame from the
    // shot-33 camera (all four roofs projected off-frame). Moved toward the
    // axis: far stalls lateral ±3 m, near stalls ±1.5 m, so all four roofs read.
    market.add(mkStall(43, -36, 0.3, "#8A2A2A"));
    market.add(mkStall(49, -36, -0.3, "#C8A84A"));
    market.add(mkStall(44.5, -42, -0.2, "#C8A84A"));
    market.add(mkStall(47.5, -42, 0.2, "#8A2A2A"));
    market.visible = false;
    R.add(market); this.market = market;

    // ---- trees: dark silhouette bands north + south, plus palace shade trees ----
    // BATCH 3 (coast): no tree may stand in the sea or on the beach (x < -34):
    // trees that the seeded layout drops there are folded into a narrow band just
    // east of the beach (x -34..-30), so they read as a tree line at the beach
    // edge. Deterministic fold, no extra rng calls, so every other tree keeps its
    // seeded position (batch 1-2 stills unchanged).
    const coastFold = (x: number) => (x < -34 ? -34 + ((-34 - x) % 4) : x);
    // FIX batch 3 (coast): no tree/bush in the shot-18 camera's near field or
    // the shot-19 landing lane. The shot-18 camera stands at (-19.8, 5.15, -30.5)
    // and a canopy there fills the frame's bottom-right corner (the green wedge
    // in the v1 still was tree 17, a fat tree at (-20.6, -32.0), 1.8 m from the
    // camera). Skipped trees still consume their rng calls, so every other tree
    // keeps its seeded position (batch 1-2 stills unchanged).
    const inCoastClear = (x: number, z: number) =>
      (x > -27 && x < -13 && z > -37 && z < -24) || (x > -48 && x < -28 && z > -9 && z < -1) ||
      // BATCH 4: no tree/bush in the Kali Mas river strip (x 26..34, z -20..32) or
      // the Daha fort footprint (x 36..54, z 32..44) - a trunk in the water or
      // through the fort wall would read as a bug. And no tree/bush in the
      // shot-23 camera corridor (x -35..-23, z -32..-20): the forest-edge camera
      // stands at (-33, 2.6, -30) and a canopy there would fill the frame, the
      // same failure as the shot-18 tree 17 in batch 3.
      (x > 26 && x < 34 && z > -20 && z < 32) || (x > 36 && x < 54 && z > 32 && z < 44) ||
      (x > -35 && x < -23 && z > -32 && z < -20) ||
      // BATCH 5: no tree/bush on the Majapahit plaza (x 35..58, z -46..-12) - a
      // trunk through the temple paving would read as a bug. Skipped trees still
      // consume their rng calls (the draws happen before this check), so every
      // other tree keeps its seeded position (batch 1-4 stills unchanged).
      // The plaza is off-frame in every approved shot (proj_batch5.py), so
      // removing these trees changes no approved still.
      (x > 35 && x < 58 && z > -46 && z < -12);
    const tr = rng(SEED);
    const kinds: VegKind[] = ["round", "fat", "tall", "round", "tall", "cone"];
    for (let i = 0; i < 40; i++) {
      const zone = i % 2;
      let x = -70 + tr() * 150;
      let z = zone === 0 ? 30 + tr() * 24 : -45 + tr() * 37;
      x = coastFold(x);
      // FIX round 3b: the first lane fix (z -28..-16) was too narrow - a tree at
      // z ~-15, right between the camera (z -22) and the riders (z -12), still
      // filled half of shot 2. Clear the WHOLE cavalry corridor
      // (x -35..-5, z -30..-8) so no tree can stand between the camera and the
      // formation; push those trees south, behind the camera.
      if (x > -35 && x < -5 && z > -30 && z < -8) z = -34 - tr() * 8;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 4 + tr() * 2.5;
      const rot = tr() * 6.28;
      if (!inCoastClear(x, z)) {
        const t = mkTree(kind, h, SEED + 100 + i);
        t.position.set(x, 0, z); t.rotation.y = rot;
        R.add(t);
      }
    }
    // FIX round 1: thicken the tree band right behind the palace (z 32..50) so the
    // horizon behind the gate is not a flat empty band.
    for (let i = 0; i < 12; i++) {
      const x = -60 + tr() * 120, z = 32 + tr() * 18;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 5 + tr() * 3;
      const t = mkTree(kind, h, SEED + 900 + i);
      t.position.set(x, 0, z); t.rotation.y = tr() * 6.28;
      R.add(t);
    }
    // ---- Hutan Tarik cluster (batch 4, shot 23): the forest edge where Wijaya
    // watches the war. Ten tall trees hand-placed around his position
    // (-25, 0, -22): behind him to the north (framing him against the forest)
    // and on both flanks, but NONE inside the shot-23 camera corridor
    // (x -35..-23, z -32..-20, cleared by inCoastClear above). A fresh rng
    // (SEED + 7000) so the main tree stream is untouched (batch 1-3 stills
    // unchanged). Heights 5-8 m: tall enough to read as forest, short enough
    // not to loom over the 10 m camera.
    // FIX fix-batch-4 round 2 (2026-12-03, Tarik regression): the v1 spots
    // (z -28..-14) stood BETWEEN the shot-2 cavalry camera (z -30) and the
    // riders (z -12.5), so two giant trees blocked the approved shot 2, and
    // (-38,-20) stood in the middle of the approved shot 18. Hand-placed
    // spots BYPASS inCoastClear and the cavalry-corridor rule, so they must
    // respect those corridors by hand. ALL spots moved north to z -12..-9:
    // just behind the riders' lane, so in shot 2 they are BACKGROUND trees
    // (never blockers), in shot 18 they are east of the coast camera (out of
    // frame), and in shot 23 they still frame Wijaya as a tree line across
    // the upper frame - verified by projection: 5 in frame in shot 23
    // (sx 0.01/0.18/0.29/0.78/0.92, gate zone sx 0.42-0.62 clear), 3 in
    // frame in shot 2 as background only, 0 in frame in shot 18. The spots
    // stay south of the dirt road (z -8..-4) so the march/charge lane stays
    // clear. Only the coordinates changed: the rng sequence (kind/height/
    // rotation per index) is untouched.
    {
      const trk = rng(SEED + 7000);
      const spots: [number, number][] = [
        [-34, -11], [-32, -9], [-30, -10], [-26, -11], [-24, -9],
        [-22, -10], [-20, -9], [-14, -10], [-12, -10], [-10, -11],
      ];
      for (let i = 0; i < spots.length; i++) {
        const [tx, tz] = spots[i];
        const kind = trk() < 0.5 ? "tall" : "round", h = 5 + trk() * 3;
        const t = mkTree(kind, h, SEED + 7000 + i);
        t.position.set(tx, 0, tz); t.rotation.y = trk() * 6.28;
        R.add(t);
      }
    }
    // distant tree line on the horizon
    const farR = rng(SEED + 5);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + farR() * 0.1, d = 130 + farR() * 60;
      const kind = farR() < 0.5 ? "tall" : "round", h = 12 + farR() * 8;
      const fx = Math.cos(a) * d, fz = Math.sin(a) * d;
      if (fx < -52) continue; // BATCH 3: the sea covers x < -52 - a far tree there would stand in the water
      const t = mkTree(kind, h, SEED + i);
      t.position.set(fx, 0, fz);
      R.add(t);
    }
    // layered hill silhouettes on the horizon.
    // FIX round 1: Lambert hills caught the warm dusk sun and read as a flat peach
    // wall behind the palace. Unlit flat silhouettes now (fog off so they stay dark).
    const hillM1 = new THREE.MeshBasicMaterial({ color: "#3A2C40", fog: false });
    const hillM2 = new THREE.MeshBasicMaterial({ color: "#2C2238", fog: false });
    const hillR = rng(SEED + 3000);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.35, d = 235 + hillR() * 35;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM1);
      hill.scale.set(120 + hillR() * 60, 28 + hillR() * 18, 70 + hillR() * 30);
      hill.position.set(Math.cos(a) * d, -4, Math.sin(a) * d);
      R.add(hill);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.9, d = 300 + hillR() * 30;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM2);
      hill.scale.set(150 + hillR() * 70, 35 + hillR() * 20, 80 + hillR() * 30);
      hill.position.set(Math.cos(a) * d, -6, Math.sin(a) * d);
      R.add(hill);
    }
    // bushes on the verges
    const br = rng(SEED + 31);
    for (let i = 0; i < 24; i++) {
      let x = -65 + br() * 145;
      let z = br() < 0.5 ? -42 + br() * 34 : 30 + br() * 22;
      x = coastFold(x); // BATCH 3: no bush in the sea or on the beach (see trees above)
      // FIX round 3b: same cavalry-corridor clearance as the trees - a bush in
      // the camera lane would sit right in front of the riders.
      if (x > -35 && x < -5 && z > -30 && z < -8) z = -34 - br() * 8;
      const bh = 0.9 + br() * 0.8;
      if (!inCoastClear(x, z)) {
        const bush = mkTree("bush", bh, SEED + 500 + i);
        bush.position.set(x, 0, z);
        R.add(bush);
      }
    }

    // ---- grass tufts (instanced, sway in update) ----
    // FIX fix-batch-2 (parent score 7, shot 14): grass blades poked through the
    // stone walkway slabs (and would poke through the new dirt road) - a visible
    // bug. Blades inside the walkway strip (|x| < 2.2, z -12..10) are mirrored out
    // to its edge; blades on the dirt road (z -8..-4, x -25..15) are pushed just
    // off the road, so the grass edges the path instead of piercing it.
    // BATCH 3 (coast): no blade in the sea or on the beach (x < -34) - blades
    // there are folded to the beach edge (x -34..-30), so the grass edges the sand.
    const clearPath = (x: number, z: number): [number, number] => {
      if (Math.abs(x) < 2.2 && z > -12 && z < 10) x = (x < 0 ? -1 : 1) * (2.2 + (2.2 - Math.abs(x)));
      if (z > -8 && z < -4 && x > -25 && x < 15) z = z < -6 ? z - 1.2 : z + 1.2;
      if (x < -34) x = -34 + ((-34 - x) % 4);
      // FIX batch 3 (coast): shot 19 landing lane (z -9..-1, x -36..-20) - blades
      // there stand right in front of the tracking camera and read as giant
      // cones, so fold them south of the lane (z -10.5), out of the camera lane.
      if (z > -9 && z < -1 && x > -36 && x < -20) z = -10.5;
      // Shot 18 foreground wedge (x -35..-17, z -34..-15): blades in the near
      // foreground of the coast camera read as giant cones, so fold them north
      // out of the wedge, spread over z -15..-10 so they read as mid-ground
      // texture instead of a bare void. Deterministic, no rng calls.
      if (x > -35 && x < -17 && z > -34 && z < -15) z = -15 + ((((x * 13.7) % 5) + 5) % 5);
      // BATCH 4 (river): no blade in the Kali Mas (x 26..34, z -20..32) - a blade
      // poking out of the water reads as a bug. Fold it to the nearer bank
      // (x 25.5 west / 34.5 east), so the grass edges the river instead.
      if (x > 26 && x < 34 && z > -20 && z < 32) x = x < 30 ? 25.5 : 34.5;
      // BATCH 4 (forest edge): no blade in the shot-23 camera corridor
      // (x -35..-23, z -32..-20) - the camera stands at (-33, 2.6, -30), so a
      // 0.6 m blade 1-2 m from the lens reads as a giant cone (same failure as
      // the coast shots in batch 3). Fold it north out of the corridor to
      // z -19..-17, at Wijaya's depth, where it reads as forest-floor grass.
      if (x > -35 && x < -23 && z > -32 && z < -20) z = -19 + ((((x * 7.3) % 2) + 2) % 2);
      // BATCH 5: no blade on the Majapahit plaza (x 35..58, z -46..-12) - blades
      // poking through the temple paving read as a bug. Fold them to the plaza's
      // south edge (z -47..-46), so the grass edges the plaza instead.
      if (x > 35 && x < 58 && z > -46 && z < -12) z = -47 + ((((x * 3.1) % 1) + 1) % 1);
      return [x, z];
    };
    const gr = rng(SEED + 13);
    const bladeGeo = new THREE.ConeGeometry(0.09, 0.6, 4);
    bladeGeo.translate(0, 0.3, 0);
    const bladeM = new THREE.MeshLambertMaterial({ color: "#3A5A2A" });
    const dryM = new THREE.MeshLambertMaterial({ color: "#6A5A2A", emissive: "#2E2410" }); // FIX fix-batch-2: a faint warm emissive so the dry grass reads at dusk instead of vanishing into the dark plain
    const N_G = 400, N_D = 300; // FIX batch 2 round 2: dry blades 90 -> 200, so the
    // south plain in shot 13 reads as textured dry grass instead of a bare dark void.
    // The first 90 blades keep their seeded positions (the rng sequence is unchanged
    // up to index 90); the extra 110 blades densify the same z -30..-2 band.
    // FIX fix-batch-2: 200 -> 260, the extra 60 blades concentrate in the march lane
    // (x -20..10, z -11..-4) so the shot-13 foreground has texture right in front
    // of the new close camera.
    // BATCH 4: 260 -> 300, the extra 40 blades texture the ground around the shot-25
    // duel (x 10..30, z 8..28), which otherwise is bare grass between the camera
    // (z 8) and the duel (z 24). The first 260 blades keep their rng sequence.
    this.grassGreen = new THREE.InstancedMesh(bladeGeo, bladeM, N_G);
    this.grassDry = new THREE.InstancedMesh(bladeGeo, dryM, N_D);
    for (let i = 0; i < N_G; i++) {
      let x = -65 + gr() * 150; let z = gr() < 0.5 ? -45 + gr() * 41 : 30 + gr() * 24;
      [x, z] = clearPath(x, z);
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      let x: number, z: number;
      if (i < 200) {
        x = -60 + gr() * 130; z = gr() < 0.5 ? -30 + gr() * 28 : 30 + gr() * 12;
      } else if (i < 260) {
        x = -20 + gr() * 30; z = -11 + gr() * 7; // march-lane foreground band
      } else {
        x = 10 + gr() * 20; z = 8 + gr() * 20; // BATCH 4: shot-25 duel foreground band
      }
      [x, z] = clearPath(x, z);
      this.grassDryBase.push({ x, z, ph: gr() * 6.28, s: 0.5 + gr() * 0.5 });
    }
    for (const m of [this.grassGreen, this.grassDry]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    const tuftGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
    tuftGeo.translate(0, 0.14, 0);
    const tuftM = new THREE.MeshLambertMaterial({ color: "#4A6A2E" });
    const N_T = 300;
    this.tufts = new THREE.InstancedMesh(tuftGeo, tuftM, N_T);
    const tr2 = rng(SEED + 55);
    for (let i = 0; i < N_T; i++) {
      let x = -20 + tr2() * 40, z = -4 + tr2() * 1.5;
      [x, z] = clearPath(x, z); // FIX fix-batch-2: keep the small green tufts off the walkway (they pierced the slabs in shot 14)
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    this.tufts.castShadow = false; this.tufts.receiveShadow = true; this.tufts.frustumCulled = false; this.tufts.layers.set(NOINK); R.add(this.tufts);

    // ---- birds: dark chevrons, wings span z, flap in update ----
    const birdM = lam("birdSing", () => ({ color: "#1A1A1A", side: THREE.DoubleSide }));
    const br2 = rng(SEED + 55);
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.03, 0.55), birdM);
        w.position.z = s * 0.27; g.add(w);
      }
      g.scale.setScalar(1.0);
      g.position.set(-50 + br2() * 80, 18 + br2() * 8, -12 + br2() * 30);
      g.userData = { off: br2() * 140, speed: 3 + br2() * 2, y0: g.position.y, z: g.position.z, ph: br2() * 6.28 };
      this.birds.push(g); R.add(g);
    }
  }

  /** camera-relative sun/moon, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative sun/moon frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[phase], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc (dusk sun) / moon disc (night), clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    (this.sunDisc.material as THREE.SpriteMaterial).color.set(phase === "night" ? new THREE.Color(1.2, 1.4, 2.0) : new THREE.Color(6.0, 4.4, 2.4));
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(phase === "night" ? 1.1 : 1.7)));
    this.sunHalo.position.copy(this.sunDisc.position);
    this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(phase === "night" ? 12 : 24)));
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(phase === "night" ? 0.5 : 1.3);
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      const base = this.cloudBase[i];
      m.position.set(base.x + t * 1.5, base.y, base.z);
      if (m.position.x > 750) m.position.x -= 1500;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[phase][i % 4];
      mat.color.setScalar(phase === "night" ? 0.6 : 0.95); // night clouds darker, dusk muted (was 1.1: the cream clouds read as flat panels in shot 5)
    }
    // ---- grass sway (wind +x) ----
    for (let i = 0; i < this.grassBase.length; i++) {
      const g = this.grassBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.07 * Math.sin(t * 1.6 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.grassGreen.setMatrixAt(i, this.m4);
    }
    this.grassGreen.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.grassDryBase.length; i++) {
      const g = this.grassDryBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.09 * Math.sin(t * 1.8 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.grassDry.setMatrixAt(i, this.m4);
    }
    this.grassDry.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.tuftBase.length; i++) {
      const g = this.tuftBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.1 * Math.sin(t * 1.9 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.tufts.setMatrixAt(i, this.m4);
    }
    this.tufts.instanceMatrix.needsUpdate = true;
    // ---- coast: the sea drifts (texture offset), the foam breathes on the
    // waterline, the junks bob at anchor (all pure functions of t, so stills
    // are deterministic). The bob is small (±5 cm, ±1 deg) so the deck soldiers
    // in shot 18 (cast.ts, static at deck height) never visibly float or sink.
    this.seaTex.offset.x = (t * 0.004) % 1;
    this.seaTex.offset.y = (t * 0.002) % 1;
    (this.foam.material as THREE.MeshBasicMaterial).opacity = 0.28 + 0.14 * Math.sin(t * 0.8);
    for (const ship of this.ships) {
      const ph = ship.userData.ph as number;
      ship.position.y = 0.05 + 0.05 * Math.sin(t * 0.9 + ph);
      ship.rotation.z = 0.02 * Math.sin(t * 0.7 + ph);
      ship.rotation.x = 0.015 * Math.sin(t * 0.8 + ph * 2);
    }
    // ---- torches flicker (flame scale + glow pulse) ----
    for (const tor of this.torches) {
      const fl = 1 + 0.15 * Math.sin(t * 9 + tor.ph) + 0.08 * Math.sin(t * 17 + tor.ph * 2);
      tor.flame.scale.set(fl, 1 + 0.2 * Math.sin(t * 11 + tor.ph), fl);
      (tor.glow.material as THREE.SpriteMaterial).opacity = 0.75 + 0.2 * Math.sin(t * 9 + tor.ph);
    }
    // ---- gate banners wave (wind +x); hidden in the tight king shots (6, 7, 8):
    // the gate dressing does not fit those framings - at any x the banners read as
    // red strips cut at the frame edges (shot 6) or a giant panel filling the top
    // corner (shot 7, envoy camera from the east). FIX batch 1 (parent score 7/8),
    // round 2: shot 8 added (a banner sliver still showed top-left).
    for (let i = 0; i < this.banners.length; i++) {
      this.banners[i].visible = id !== 6 && id !== 7 && id !== 8;
      if (id === 6 || id === 7 || id === 8) continue;
      this.banners[i].rotation.x = 0.06 * Math.sin(t * 1.6 + i * 1.9);
      this.banners[i].rotation.z = 0.04 * Math.sin(t * 1.3 + i);
    }
    // Majapahit gate banners wave with the same wind (they are children of the
    // majapahit group, so they are hidden with it outside shots 29-34).
    for (let i = 0; i < this.majaBanners.length; i++) {
      this.majaBanners[i].rotation.x = 0.06 * Math.sin(t * 1.6 + i * 1.9);
      this.majaBanners[i].rotation.z = 0.04 * Math.sin(t * 1.3 + i);
    }
    // ---- cavalry horses: only shot 2; trot +x, legs alternate, body bobs ----
    const riding = id === 2;
    for (let i = 0; i < this.horses.length; i++) {
      const h = this.horses[i];
      h.group.visible = riding;
      if (!riding) continue;
      const hx = riderX(f) + i * 2.0, hz = RIDER_Z[i]; // FIX batch 1: spacing 2.4 -> 2.0, matches cast.ts riders() (leftmost horse was cut at the frame edge)
      h.group.position.set(hx, 0, hz);
      const ph = t * 8 + i * 1.6;
      h.group.position.y = 0.04 * Math.abs(Math.sin(ph));
      for (let j = 0; j < 4; j++) {
        h.legs[j].rotation.z = 0.5 * Math.sin(ph + (j % 2 ? Math.PI : 0) + (j < 2 ? 0 : 0.6));
      }
    }
    // ---- map arrows: fade in during their shot ----
    // FIX round 2: the arrows were opacity 0 but still visible=true, so the ink pass
    // drew their outlines (a ghost arrow on the map in shot 1). Hide them when off.
    const arrowOp = (shot: number, a: number, b: number) => {
      if (id !== shot) return 0;
      const k = Math.max(0, Math.min(1, (f - a) / (b - a)));
      return k;
    };
    const setArrow = (m: THREE.Group, op: number) => {
      (m.userData.mat as THREE.MeshBasicMaterial).opacity = op;
      m.visible = op > 0;
    };
    // Yuan arrow: grows in shot 1 (v2 opening: Mongol datang ke Jawa), shot 9 (the
    // Yuan records map - parent: the arrow was missing from this frame) and shot 11
    // (Khan sends troops). FIX batch 1 round 2: shot 9 added.
    setArrow(this.arrowYuan, Math.max(arrowOp(1, 28, 97), arrowOp(9, 659, 691), arrowOp(11, 788, 822)));
    setArrow(this.arrowKediri, arrowOp(12, 882, 914));
    // Power-shift arrow (shot 20, gold): the seat of power moves Singhasari -> Daha.
    // Grows across the shot (f1554-1606) while the VO lists the fallen king, the
    // fallen kingdom, and the new ruler of the region.
    setArrow(this.arrowPower, arrowOp(20, 1554, 1606));
    // Leave arrow (shot 28): the Mongols sail home north to Yuan. Grows f2387-2424
    // so it is ~97% grown at the still (f2423), like the shot-20 arrow at its still.
    setArrow(this.arrowLeave, arrowOp(28, 2387, 2424));
    // ---- Daha fort (shot 25 only): the siege target, invisible in every other shot.
    this.fort.visible = id === 25;
    // ---- Majapahit site (batch 5): the temple complex in shots 29, 30, 32, 33, 34;
    // the ruins only in shot 29 (the old order in the foreground); the market
    // only in shot 33 (the city rising). The Majapahit torches burn only in the
    // Majapahit shots (they stand in the SE plaza, off-frame in every approved
    // shot, but hiding them outside batch 5 removes all regression risk).
    const MAJA = id === 29 || id === 30 || id === 32 || id === 33 || id === 34;
    this.majapahit.visible = MAJA;
    this.ruins.visible = id === 29;
    this.market.visible = id === 33;
    for (const t of this.majaTorches) t.group.visible = MAJA;
    // ---- fallen crown (shots 17, 21, 22) + fallen torch (shots 16, 17, 21, 22):
    // the aftermath. Shot 21 is the same empty throne at night; shot 22 keeps the
    // crown + torch in the background while the Mongols wait in the yard.
    this.fallenCrown.visible = id === 17 || id === 21 || id === 22;
    this.fallenTorch.visible = id === 16 || id === 17 || id === 21 || id === 22;
    // ---- birds fly +x across the sky ----
    for (const b of this.birds) {
      const d = b.userData as { off: number; speed: number; y0: number; z: number; ph: number };
      const x = -60 + ((t * d.speed + d.off) % 150);
      b.position.set(x, d.y0 + Math.sin(t * 0.8 + d.ph) * 1.2, d.z);
      const flap = 0.45 * Math.sin(t * 6 + d.ph);
      (b.children[0] as THREE.Mesh).rotation.x = flap;
      (b.children[1] as THREE.Mesh).rotation.x = -flap;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = phase === "night" ? "#c8d8ff" : "#ffcf9e";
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
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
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
