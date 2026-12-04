// The Aceh coast diorama as one three.js scene: the sea south (z -60..-12), the beach
// (z -12..-2), the palace north (x -12..12, z 12..26, white plaster + gold dome +
// red banners), the two Dutch ships at (-8, -28) and (8, -30), the Aceh flagship
// at (4, -22), coconut palms edging the beach. All from code (boxGeometry,
// cylinders, canvas-painted textures). NO GLB props anywhere.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Deterministic seeded layout (seed 20261205). Wind blows +x. Torches burn at the
// gate, on the beach and on the Dutch deck (emissive flame + glow, flickering with sin(t)).
// Ships rock gently (max ~1.5 deg) ONLY in the wide sea shots (1, 12, 15, 18); in the
// deck shots (8, 9, 10, 11, 13, 14) they are STATIC, because the characters stand on
// the deck in world coordinates and rocking would make their feet float or sink.
// NO fort, NO pier, NO stilt houses, NO market, NO gold bag, NO stone table: the
// portrait cameras all look along +-z, so anything at |x| > ~4 m near the beach is
// outside every frame; only props on or near the z-axis (or far enough south to read
// at a small angle) are built. The fort, pier and village were dropped on that
// geometry, not on taste (ENVIRONMENT_BIBLE.md, "yang tidak dibangun").
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, stoneHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, boatZ12, ship1Z15 } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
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
/** painted banner: RED field (Aceh), gold border, white crescent emblem. */
const bannerTex = () => ctex("bannerAceh", 128, 256, (g) => {
  g.fillStyle = "#8A1A1A"; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "#D9A441"; g.lineWidth = 8; g.strokeRect(6, 6, 116, 244);
  g.fillStyle = "#F0EAD8";
  g.beginPath(); g.arc(64, 100, 30, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#8A1A1A";
  g.beginPath(); g.arc(74, 92, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#D9A441"; g.fillRect(34, 180, 60, 10);
});
/** flame teardrop profile: narrow base, widest at one third, tapering to a
 *  curved tip. A cone reads as a neat orange triangle; a lathe teardrop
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
  const poleM = new THREE.MeshLambertMaterial({ color: poleCol, emissive: "#3A2410" });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.3, h, 8), poleM);
  pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const bowlM = new THREE.MeshLambertMaterial({ color: "#A67C2E", emissive: "#4A3208" });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.15, 10), bowlM);
  bowl.position.y = h + 0.05; g.add(bowl);
  const flame = new THREE.Mesh(flameGeo(0.16 * flameS, 0.55 * flameS),
    new THREE.MeshBasicMaterial({ color: "#FF9040" }));
  flame.position.y = h + 0.1; g.add(flame);
  const inner = new THREE.Mesh(flameGeo(0.09 * flameS, 0.34 * flameS),
    new THREE.MeshBasicMaterial({ color: "#FFD23E" }));
  inner.position.set(0.02, 0.05, 0.01); flame.add(inner);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: torchTex(), color: new THREE.Color(1, 1, 1),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(1.6); glow.position.y = h + 0.45; glow.layers.set(NOINK);
  g.add(glow);
  g.position.set(x, 0, z);
  return { group: g, flame, glow, baseY: h + 0.1, ph: x * 1.7 + z };
};

/** the Dutch tricolor as flown in 1599: orange-white-blue horizontal bands. */
const tricolorTex = () => ctex("flagDutch", 96, 64, (g) => {
  g.fillStyle = "#E8722A"; g.fillRect(0, 0, 96, 22);
  g.fillStyle = "#F0EAD8"; g.fillRect(0, 22, 96, 21);
  g.fillStyle = "#2A4A8A"; g.fillRect(0, 43, 96, 21);
});
/** the Aceh red banner: red field + white crescent. */
const crescentTex = () => ctex("flagAceh", 96, 64, (g) => {
  g.fillStyle = "#8A1A1A"; g.fillRect(0, 0, 96, 64);
  g.fillStyle = "#F0EAD8";
  g.beginPath(); g.arc(44, 32, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#8A1A1A";
  g.beginPath(); g.arc(50, 28, 14, 0, Math.PI * 2); g.fill();
});

/** a sailing ship as its own group (local origin at the waterline centre, bow +z
 *  (south, toward the beach), stern castle -z (north)). Length 9 m, beam 3 m.
 *  deckY: the deck top in world y (Dutch 1.6, Aceh 1.4); the cast places deck
 *  characters at exactly deckY, so the deck plane top is built at deckY.
 *  Masts stand NORTH of the deck action zone (local z +1..+2.5, where the
 *  characters stand): main mast at z -1.5, mizzen on the stern castle at z -3.3,
 *  so no mast ever stands between a deck camera and its subject.
 *  Returns the group + its sails and flag (update() sways them). */
const mkShip = (deckY: number, dutch: boolean) => {
  const g = new THREE.Group();
  const hullM = lam(dutch ? "hullDutch" : "hullAceh", () => ({ color: dutch ? "#4A3426" : "#6B4A2A", emissive: "#1A0E06" }));
  const deckM = lam("deckWood", () => ({ color: "#8A6A44", emissive: "#241608" }));
  const sailM = lam("sailCloth", () => ({ color: "#E8DCC0", emissive: "#3A2E18", side: THREE.DoubleSide }));
  const goldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
  const sails: THREE.Mesh[] = [];
  // hull + raised bow + stern castle + deck + rails
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, deckY - 0.2, 7.8), hullM);
  hull.position.set(0, (0.2 + deckY) / 2, -0.1); hull.castShadow = true; g.add(hull);
  const bowCap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.8), hullM);
  bowCap.position.set(0, deckY + 0.1, 4.0); bowCap.castShadow = true; g.add(bowCap);
  // Short bow post: it must stay below every deck camera's sightline. The deck
  // cameras sit 0.5-1 m off the bow on the ship's centreline, so a tall stem
  // (top deckY+1.3) filled 30-60% of shots 09/10 as a foreground box. Top now
  // deckY+0.4 (0.4 m above the deck), clear of all deck framings (fix round 2).
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.14), deckM);
  stem.position.set(0, deckY + 0.1, 4.35); stem.rotation.x = 0.25; g.add(stem);
  const castle = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.4), hullM);
  castle.position.set(0, deckY + 0.65, -3.3); castle.castShadow = true; g.add(castle);
  const castleRoof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.6), deckM);
  castleRoof.position.set(0, deckY + 1.4, -3.3); g.add(castleRoof);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.04, 7.8), deckM);
  deck.position.set(0, deckY - 0.02, -0.1); deck.receiveShadow = true; g.add(deck);
  for (const sx of [-1.27, 1.27]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 7.8), deckM);
    rail.position.set(sx, deckY + 0.22, -0.1); g.add(rail);
  }
  const sternRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.06), deckM);
  sternRail.position.set(0, deckY + 0.22, -3.95); g.add(sternRail);
  // gold trim along the stern castle (the Dutch ships + the flagship both carry it)
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.1, 1.44), goldM);
  trim.position.set(0, deckY + 1.32, -3.3); g.add(trim);
  // masts: main at z -1.5, mizzen on the castle at z -3.3
  const mastM = lam("mastWood", () => ({ color: "#5A3A22", emissive: "#201208" }));
  const main = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.0, 8), mastM);
  main.position.set(0, deckY + 2.5, -1.5); main.castShadow = true; g.add(main);
  const mizzen = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.2, 8), mastM);
  mizzen.position.set(0, deckY + 2.5, -3.3); g.add(mizzen);
  // sails (cream, slight billow) + yards
  const mainSail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.04), sailM);
  mainSail.position.set(0, deckY + 3.3, -1.5); mainSail.rotation.x = 0.06; mainSail.castShadow = true;
  g.add(mainSail); sails.push(mainSail);
  const mainYard = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), mastM);
  mainYard.rotation.z = Math.PI / 2; mainYard.position.set(0, deckY + 2.25, -1.5); g.add(mainYard);
  const mizSail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.04), sailM);
  mizSail.position.set(0, deckY + 2.7, -3.3); mizSail.rotation.x = 0.06;
  g.add(mizSail); sails.push(mizSail);
  const mizYard = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), mastM);
  mizYard.rotation.z = Math.PI / 2; mizYard.position.set(0, deckY + 2.05, -3.3); g.add(mizYard);
  // flag at the main mast top: Dutch tricolor, or the Aceh red crescent banner
  const flagMat = new THREE.MeshBasicMaterial({ map: dutch ? tricolorTex() : crescentTex(), side: THREE.DoubleSide });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), flagMat);
  flag.position.set(0.38, deckY + 5.15, -1.5);
  g.add(flag);
  // broadside cannons (Dutch warships only): one per side, low, clear of the
  // deck action zone (local z +1..+2.5) so they never clutter a duel close-up.
  if (dutch) {
    const cannonM = lam("cannonIron", () => ({ color: "#2A2A2E", emissive: "#0E0E12" }));
    for (const sx of [-1.35, 1.35]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.9, 10), cannonM);
      c.rotation.z = Math.PI / 2; c.position.set(sx, deckY + 0.3, 0.3); c.castShadow = true; g.add(c);
    }
  }
  return { group: g, sails, flag };
};

/** a sampan for the charge (shot 12): local origin at the waterline centre,
 *  length 4.4 m along z. The hull top IS the deck (y 0.4): the cast places the
 *  rowers at exactly y 0.4, so they stand on the hull, never float or sink. */
const mkBoat = () => {
  const g = new THREE.Group();
  const woodM = lam("boatWood", () => ({ color: "#6B4A2A", emissive: "#241608" }));
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 4.0), woodM);
  hull.position.y = 0.22; hull.castShadow = true; g.add(hull);
  for (const sz of [-2.05, 2.05]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 0.5), woodM);
    cap.position.set(0, 0.5, sz); cap.rotation.x = sz > 0 ? -0.25 : 0.25; g.add(cap);
  }
  for (const sx of [-0.75, 0.75]) {
    const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 6), woodM);
    oar.position.set(sx, 0.15, 0.3); oar.rotation.z = sx > 0 ? -0.9 : 0.9; oar.rotation.x = 0.2; g.add(oar);
  }
  return g;
};

/** a coconut palm: leaning trunk + six drooping fronds + coconuts. */
const mkPalm = (x: number, z: number, h: number, lean: number, seed: number) => {
  const g = new THREE.Group();
  const trunkM = lam("palmTrunk", () => ({ color: "#6A4A2A", emissive: "#241608" }));
  const frondM = lam("palmFrond", () => ({ color: "#3A6A2A", emissive: "#142A10", side: THREE.DoubleSide }));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, h, 8), trunkM);
  trunk.position.y = h / 2; trunk.rotation.z = lean; trunk.castShadow = true; g.add(trunk);
  const topX = -Math.sin(lean) * h, topY = Math.cos(lean) * h;
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.position.set(topX, topY, 0);
    holder.rotation.y = (i / 6) * Math.PI * 2 + seed;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 1.9), frondM);
    frond.position.z = 0.8; frond.rotation.x = -0.7; frond.castShadow = true;
    holder.add(frond);
    g.add(holder);
  }
  const nutM = lam("palmNut", () => ({ color: "#5A3A1A", emissive: "#1E1004" }));
  for (let i = 0; i < 3; i++) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), nutM);
    nut.position.set(topX + (i - 1) * 0.14, topY - 0.15, (i % 2 ? 0.12 : -0.1));
    g.add(nut);
  }
  g.position.set(x, 0, z);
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
  // ---- the fleet: two Dutch ships + the Aceh flagship (fixed anchor positions,
  //   ENVIRONMENT_BIBLE); ship 1 sails away in shot 15, the boats charge in shot 12 ----
  private ship1: THREE.Group; private ship2: THREE.Group; private acehShip: THREE.Group;
  private sails: { m: THREE.Mesh; ph: number }[] = [];
  private flags: { m: THREE.Mesh; ph: number }[] = [];
  // ---- the three sampans of shot 12 (move with boatZ12) ----
  private boats: THREE.Group[] = [];
  // ---- shot-only props: Davis's table + journal (shot 8), pepper sacks (shot 15,
  //   parented to ship 1 so they sail with it), the memorial stone + flag (shot 17) ----
  private davisTable: THREE.Group; private sacks: THREE.Group; private memorial: THREE.Group;
  private memFlag: THREE.Mesh;
  // ---- the sea: foam strips at the shoreline + swell rollers, animated in update ----
  private foam: THREE.Mesh[] = [];
  private foamBase: { x: number; z: number; ph: number }[] = [];
  private swell: THREE.Mesh[] = [];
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
    const discTex = () => ctex("sunDiscKal", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloKal", 256, 256, (g) => {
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

    // ---- ground: north grass + the sea + the beach ----
    // The grass plane covers everything at y 0; the sea (y 0.05) and the beach
    // (y 0.03) sit above it in their zones, so no z-fighting.
    const b = new Batch();
    M.grass = lam("grassKal", () => ({ map: grassHD(), color: "#4A5A3A" }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // the sea: teal-blue #2A6A8A with lighter streaks + foam specks, z -350..-12
    const seaTex = ctex("seaAceh", 512, 512, (g, r) => {
      g.fillStyle = "#2A6A8A"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 80; i++) {
        g.strokeStyle = `rgba(122,176,200,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 2;
        const y = r() * 512; g.beginPath(); g.moveTo(r() * 512, y); g.lineTo(r() * 512 + 40 + r() * 120, y + (r() - 0.5) * 8); g.stroke();
      }
      for (let i = 0; i < 300; i++) {
        g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`;
        g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
      }
    });
    seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(10, 6);
    const seaM = new THREE.MeshLambertMaterial({ map: seaTex });
    b.add(quadUp(-350, 350, -350, -12, 1, 1, 0.05), seaM);
    // wet sand band at the waterline
    const wetM = lam("wetSand", () => ({ color: "#C8A86A" }));
    b.add(quadUp(-350, 350, -12, -10.5, 1, 1, 0.035), wetM);
    // the beach: sand #D9B878 with speckles, z -12..-2
    const sandTex = ctex("sandAceh", 512, 512, (g, r) => {
      g.fillStyle = "#D9B878"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = ["#C8A86A", "#E8C888", "#B89A68", "#E0C088"][Math.floor(r() * 4)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
      }
    });
    sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(20, 1);
    const sandM2 = new THREE.MeshLambertMaterial({ map: sandTex });
    b.add(quadUp(-350, 350, -12, -2, 1, 1, 0.03), sandM2);
    b.build(R);
    // flat stones + one driftwood piece on the beach, off the march line
    // (x -4..4, z -7..-5) and off the throne-camera corridor, so nobody steps on one.
    const edgeM = lam("edgeStone", () => ({ map: stoneHD(), color: "#8A8A7A" }));
    for (const [x, z, h] of [[-3.5, -8.5, 0.24], [3.5, -7.8, 0.28], [-3.2, -5.2, 0.22]] as const) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.3), edgeM);
      s.position.set(x, h / 2, z); s.rotation.y = rng(SEED + 23 + x * 5 + z * 3)() * 0.9; s.castShadow = true;
      R.add(s);
    }
    const driftM = lam("driftWood", () => ({ color: "#6A4A2A", emissive: "#241608" }));
    const drift = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.22), driftM);
    drift.position.set(2.8, 0.07, -8.8); drift.rotation.y = 0.5; drift.castShadow = true;
    R.add(drift);

    // ---- the sea in motion: foam strips at the shoreline + swell rollers ----
    const foamM = new THREE.MeshBasicMaterial({ color: "#E8F0F0", transparent: true, opacity: 0.45, depthWrite: false });
    for (let i = 0; i < 8; i++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.02, 0.45), foamM.clone());
      const fx = -18 + i * 5 + (i % 2) * 1.5;
      strip.position.set(fx, 0.07, -11.3);
      R.add(strip); this.foam.push(strip); this.foamBase.push({ x: fx, z: -11.3, ph: i * 1.3 });
    }
    const swellM = new THREE.MeshBasicMaterial({ color: "#7AB0C8", transparent: true, opacity: 0.3, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const roll = new THREE.Mesh(new THREE.BoxGeometry(40, 0.04, 0.5), swellM.clone());
      roll.position.set(-10 + i * 6, 0.06, -16 - i * 8);
      R.add(roll); this.swell.push(roll);
    }

    // ---- palace: WHITE PLASTER + TEAK + GOLD DOME (Aceh, NOT Kalingga sandstone/ijuk,
    //   NOT Majapahit red brick) ----
    // Three white terraces rising north, a teak hall on top with a gold dome.
    // The throne sits on the first terrace at (0, 1.2, 14.5).
    const plasterM = lam("plasterAceh", () => ({ map: stoneHD(), color: "#E8E0D0" }));
    const plasterDarkM = lam("plasterAcehDark", () => ({ map: stoneHD("stoneDarkKal"), color: "#B8A888" }));
    const teakM = lam("teakPalace", () => ({ map: stoneHD("teakKal"), color: "#4A3426", emissive: "#2A1A10" }));
    const goldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
    const pb = new Batch();
    // three terraces, base z 14..24, centred x 0
    pb.add(boxGeo(V(-8, 0, 14), V(8, 1.2, 24), 0), plasterM);
    pb.add(boxGeo(V(-6, 1.2, 15), V(6, 2.4, 23), 0), plasterM);
    pb.add(boxGeo(V(-4, 2.4, 16), V(4, 3.6, 22), 0), plasterM);
    // teak hall on top + gold dome (hemisphere r 1.6 on a low teak drum) + finial
    pb.add(boxGeo(V(-2, 3.6, 17), V(2, 6.1, 21), 0), teakM);
    pb.add(boxGeo(V(-2.2, 6.1, 16.8), V(2.2, 6.5, 21.2), 0), teakM);
    pb.add(new THREE.SphereGeometry(1.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldM,
      new THREE.Matrix4().compose(V(0, 6.5, 19), new THREE.Quaternion(), V(1, 1, 1)));
    pb.add(new THREE.ConeGeometry(0.15, 0.5, 8), goldM,
      new THREE.Matrix4().compose(V(0, 8.25, 19), new THREE.Quaternion(), V(1, 1, 1)));
    // hall doorway: tall ARCHED double door with a gold CRESCENT emblem, warm slit of
    // lamplight down the middle (the Aceh door, not the Kalingga sun door).
    const doorTex = ctex("doorWoodAceh", 128, 256, (g) => {
      g.fillStyle = "#2E1A10"; g.fillRect(0, 0, 128, 256);
      g.fillStyle = "#241407";
      for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 3, 256);
      g.strokeStyle = "rgba(200,160,90,0.25)"; g.lineWidth = 2;
      for (let x = 16; x < 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
      g.strokeStyle = "#D9A441"; g.lineWidth = 5;
      g.beginPath(); g.arc(64, 96, 52, Math.PI, 0); g.stroke();
      g.beginPath(); g.moveTo(12, 96); g.lineTo(12, 256); g.moveTo(116, 96); g.lineTo(116, 256); g.stroke();
      g.fillStyle = "#D9A441";
      g.beginPath(); g.arc(64, 72, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#2E1A10";
      g.beginPath(); g.arc(70, 68, 10, 0, Math.PI * 2); g.fill();
      const grad = g.createLinearGradient(58, 0, 70, 0);
      grad.addColorStop(0, "rgba(255,144,64,0)");
      grad.addColorStop(0.5, "rgba(255,144,64,0.55)");
      grad.addColorStop(1, "rgba(255,144,64,0)");
      g.fillStyle = grad; g.fillRect(58, 96, 12, 160);
    });
    const doorM = lam("hallDoor", () => ({ map: doorTex, side: THREE.DoubleSide }));
    pb.add(quad(V(-0.9, 3.6, 16.98), V(0.9, 3.6, 16.98), V(0.9, 5.4, 16.98), V(-0.9, 5.4, 16.98)), doorM);
    // stairs from the yard (z 10.5) to the first terrace (z 14, y 1.2): full-height
    // steps, ascending from the yard to the terrace top.
    for (let i = 0; i < 4; i++) {
      const sy = i * 0.3, sz = 10.5 + i * 0.9 + 0.9;
      pb.add(boxGeo(V(-1.5, 0, sz - 0.9), V(1.5, sy + 0.3, sz), 0), plasterM);
    }
    // throne on the first terrace (y 1.2), at (0, 1.2, 14.2..15.1): stepped dais +
    // wider seat + red cushion + gold front edge + armrests with gold caps + a tall
    // back in 3 narrowing tiers + a gold sun disc with 8 rays on the back + a gold
    // finial on top. From the throne camera it looms above the kneeling Malahayati.
    pb.add(boxGeo(V(-1.3, 1.2, 13.9), V(1.3, 1.45, 15.3), 0), plasterM);
    pb.add(boxGeo(V(-1.0, 1.45, 14.2), V(1.0, 1.95, 15.1), 0), plasterDarkM);
    const cushionM = lam("cushionAceh", () => ({ color: "#B03A30" }));
    pb.add(boxGeo(V(-0.85, 1.95, 14.3), V(0.85, 2.15, 15.0), 0), cushionM);
    pb.add(boxGeo(V(-1.05, 1.8, 14.15), V(1.05, 1.95, 14.3), 0), goldM);
    pb.add(boxGeo(V(-1.0, 1.95, 14.3), V(-0.8, 2.5, 15.0), 0), plasterDarkM);
    pb.add(boxGeo(V(0.8, 1.95, 14.3), V(1.0, 2.5, 15.0), 0), plasterDarkM);
    pb.add(boxGeo(V(-1.02, 2.5, 14.3), V(-0.78, 2.62, 15.0), 0), goldM);
    pb.add(boxGeo(V(0.78, 2.5, 14.3), V(1.02, 2.62, 15.0), 0), goldM);
    pb.add(boxGeo(V(-0.95, 1.95, 14.7), V(0.95, 3.2, 15.1), 0), plasterDarkM);
    pb.add(boxGeo(V(-0.7, 3.2, 14.75), V(0.7, 4.1, 15.05), 0), plasterDarkM);
    pb.add(boxGeo(V(-0.45, 4.1, 14.8), V(0.45, 4.95, 15.0), 0), plasterDarkM);
    // the gold disc sits small (r 0.2) at the top tier (y 4.35), clearly above the
    // Sultan's crown, still reading as the throne's gold sun (Ratu Shima fix-round 1).
    pb.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), goldM,
      new THREE.Matrix4().compose(V(0, 4.35, 14.88), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rayQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a));
      const rayP = V(Math.sin(a) * 0.3, 4.35 + Math.cos(a) * 0.3, 14.86);
      pb.add(new THREE.BoxGeometry(0.07, 0.2, 0.04), goldM,
        new THREE.Matrix4().compose(rayP, rayQ, V(1, 1, 1)));
    }
    pb.add(new THREE.ConeGeometry(0.12, 0.35, 4), goldM,
      new THREE.Matrix4().compose(V(0, 5.12, 14.9), new THREE.Quaternion(), V(1, 1, 1)));
    // wooden gate (gapura kayu) at z 9: two teak pillars + lintel + tiered teak roof.
    // The gate stands 1.9 m in front of the throne cameras (z 7.5): the pillars sit
    // ~60 deg off-axis, outside the frame, so they never block the Sultan; the gate
    // reads as a distant silhouette in the north-looking beach shots (5, 7).
    pb.add(boxGeo(V(-4, 0, 9.5), V(-3, 5, 10.5), 0), teakM);
    pb.add(boxGeo(V(3, 0, 9.5), V(4, 5, 10.5), 0), teakM);
    pb.add(boxGeo(V(-4.5, 4.8, 9.5), V(4.5, 5.6, 10.5), 0), teakM);
    pb.add(boxGeo(V(-3.6, 5.6, 9.7), V(3.6, 6.2, 10.3), 0), teakM);
    pb.add(boxGeo(V(-2.6, 6.2, 9.8), V(2.6, 6.7, 10.2), 0), teakM);
    pb.add(new THREE.ConeGeometry(0.15, 0.5, 8), goldM,
      new THREE.Matrix4().compose(V(0, 6.95, 10), new THREE.Quaternion(), V(1, 1, 1)));
    // low white walls around the palace yard
    pb.add(boxGeo(V(-16, 0, 10), V(-14, 2, 28), 0), plasterM);
    pb.add(boxGeo(V(14, 0, 10), V(16, 2, 28), 0), plasterM);
    pb.add(boxGeo(V(-16, 0, 26), V(16, 2, 28), 0), plasterM);
    // red banners hanging from the gate lintel, waving in update().
    // Painted canvas texture + unlit material so the banner always reads red + gold.
    const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide });
    for (const bx of [-4.2, 4.2]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), bannerMat);
      ban.position.set(bx, 3.6, 9.4);
      R.add(ban); this.banners.push(ban);
    }
    // torches: flanking the gate + two at the water's edge (they read in the night
    // shore shot 4 and the beach close-up shot 2, at the frame edges).
    // Fix round 1 relock (2026-12-04, shot 06): the west beach torch stood at
    // (-1.5, -10), exactly on the shot-6 tracking camera's axis: the march
    // camera tracks marchX6(f) (-2.5 -> -0.35 across the shot) and crosses
    // x -1.5 at f603, 2 frames before the f605 still, so the pole (2.2 m,
    // r 0.06-0.078, only ~2.3 m ahead of the lens) filled x 52-63% full height
    // and hid half of Malahayati (projection-verified, proj_fix_relock06.py).
    // Moved west to (-3.5, -10): out of shot 6 at every frame (x 107-298%),
    // and the sweep of all 19 still frames proves it stays in frame exactly
    // where it was in shots 1/15/18/19 (x 34% -> 13%, 50% -> 29%) and out
    // everywhere else; shot 4 loses only a 1% edge sliver. The other beach
    // torch (1.5, -10) is UNCHANGED: it is the torch that reads in shot 2.
    for (const [tx, tz] of [[-5, 9], [5, 9], [-3.5, -10], [1.5, -10]] as const) {
      const t = mkTorch(tx, tz);
      R.add(t.group); this.torches.push(t);
    }
    pb.build(R);

    // ---- the fleet ----
    // Dutch ship 1 (Cornelis) at (-8, -28), Dutch ship 2 at (8, -30), the Aceh
    // flagship at (4, -22). Deck tops: Dutch 1.6, Aceh 1.4 (the cast stands there).
    const s1 = mkShip(1.6, true);
    s1.group.position.set(-8, 0, -28);
    R.add(s1.group); this.ship1 = s1.group;
    const s2 = mkShip(1.6, true);
    s2.group.position.set(8, 0, -30);
    R.add(s2.group); this.ship2 = s2.group;
    const sA = mkShip(1.4, false);
    sA.group.position.set(4, 0, -22);
    R.add(sA.group); this.acehShip = sA.group;
    for (const s of [s1, s2, sA]) {
      s.sails.forEach((m, i) => this.sails.push({ m, ph: i * 1.7 + s.group.position.x }));
      this.flags.push({ m: s.flag, ph: s.group.position.x * 1.3 });
    }
    // deck torches on ship 1 (Cornelis's ship): they burn in the night duel (shot 13),
    // flanking the duelists behind them (local z -0.5, by the main mast).
    for (const [tx, tz] of [[-1.0, -0.5], [1.0, -0.5]] as const) {
      const t = mkTorch(tx, tz, 1.6, 0.05);
      t.group.position.y = 1.6;
      this.ship1.add(t.group); this.torches.push(t);
    }
    // pepper sacks on ship 1's deck (shot 15 only): parented to the ship, so they
    // sail away with it. Four sacks, local z +1.5..+2.2 (the action zone, clear of
    // the masts and the castle).
    {
      const sacks = new THREE.Group();
      const sackM = lam("pepperSack", () => ({ color: "#6A4A2A", emissive: "#241608" }));
      for (const [sx, sz] of [[-0.5, 1.5], [0.5, 1.5], [-0.4, 2.2], [0.4, 2.2]] as const) {
        const sack = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), sackM);
        sack.scale.set(1, 0.8, 1); sack.position.set(sx, 1.6 + 0.28, sz); sack.castShadow = true;
        sacks.add(sack);
      }
      sacks.visible = false;
      this.ship1.add(sacks); this.sacks = sacks;
    }
    // ---- the three sampans of the charge (shot 12 only) ----
    for (let i = 0; i < 3; i++) {
      const boat = mkBoat();
      boat.visible = false;
      R.add(boat); this.boats.push(boat);
    }
    // ---- Davis's table + open journal (shot 8 only) ----
    // On the Dutch deck at (-8, -26.0), deck height 1.6: Davis leans over it
    // from the north (he stands at (-8, 1.6, -26.8)); the camera looks north
    // from the bow, so the journal reads in the foreground and Davis behind it.
    {
      const dt = new THREE.Group();
      const woodM = lam("davisTableWood", () => ({ color: "#5A3A22", emissive: "#201208" }));
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.8), woodM);
      top.position.y = 2.28; top.castShadow = true; dt.add(top);
      for (const [lx, lz] of [[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.08), woodM);
        leg.position.set(lx, 1.94, lz); dt.add(leg);
      }
      const pageM = lam("journalPage", () => ({ color: "#F0EAD8", emissive: "#4A3A22" }));
      for (const s of [-1, 1]) {
        const page = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.42), pageM);
        page.position.set(s * 0.17, 2.33, 0); page.rotation.z = s * 0.08; dt.add(page);
      }
      const inkM = lam("inkwell", () => ({ color: "#1A1A22", emissive: "#050508" }));
      const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 8), inkM);
      ink.position.set(0.4, 2.36, 0.2); dt.add(ink);
      const quill = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.3), pageM);
      quill.position.set(0.42, 2.38, 0.32); quill.rotation.x = 0.4; dt.add(quill);
      // Group at y 0: the parts already carry absolute heights (legs stand on
      // the deck at 1.6, top plate at 2.28). Group y 1.6 floated the whole
      // table 1.6 m above the deck, above Davis's head, invisible in shot 08
      // (fix round 2).
      dt.position.set(-8, 0, -26.0);
      dt.visible = false;
      R.add(dt); this.davisTable = dt;
    }
    // ---- the memorial stone + red-white flag (shot 17 only) ----
    // On the beach at (4, 0, -6): a stone slab + the red-white flag on a pole.
    {
      const mem = new THREE.Group();
      const stoneM = lam("memorialStone", () => ({ map: stoneHD(), color: "#9A958A" }));
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 0.7), stoneM);
      base.position.y = 0.15; base.castShadow = true; mem.add(base);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.8, 0.35), stoneM);
      slab.position.y = 1.2; slab.castShadow = true; mem.add(slab);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.3), stoneM);
      cap.position.y = 2.25; mem.add(cap);
      const poleM = lam("memorialPole", () => ({ color: "#5A3A22", emissive: "#201208" }));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 8), poleM);
      pole.position.set(1.6, 1.6, 0.3); pole.castShadow = true; mem.add(pole);
      const rwTex = ctex("flagRedWhite", 96, 64, (g) => {
        g.fillStyle = "#C8102E"; g.fillRect(0, 0, 96, 32);
        g.fillStyle = "#F0EAD8"; g.fillRect(0, 32, 96, 32);
      });
      const flagMat = new THREE.MeshBasicMaterial({ map: rwTex, side: THREE.DoubleSide });
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), flagMat);
      flag.position.set(2.08, 2.9, 0.3);
      mem.add(flag); this.memFlag = flag;
      mem.position.set(4, 0, -6);
      mem.visible = false;
      R.add(mem); this.memorial = mem;
    }

    // ---- coconut palms edging the beach, OUTSIDE the cameras' top-of-frame zone
    // (fix round 1, 2026-12-04): the old palms (x +-2.5..3, z -1..1, h 5-6.5)
    // stood 6-9 m from the harbour camera, so their fronds crossed the top label
    // in shot 1, and 12-14 m from the north-looking beach cameras, where their
    // trunks + fronds crossed into an X that read as scaffolding in shot 6.
    // The new palms sit at |x| 4.5-5 (outside the ~16 deg horizontal half-fov of
    // every beach/harbour camera, so only a frond tip ever enters at a frame
    // edge, mid-height) and are shorter (h 3.5-4.5, crowns at ~2.5-3.3 m, below
    // the label zone and below the top 25% of every frame). Shorter, more
    // drooping fronds (1.9 m, -0.7 rad) read as palm leaves, not poles. The pair
    // at z 2 also clears the shot-17 memorial camera, which used to sit exactly
    // on top of the old (3, -1) palm trunk. Framing changes in shots 1, 5, 6
    // (palms leave the frame top); shots 2 and 4 are unaffected (palms behind
    // their cameras); batch 2/3 shots render with the new palms from the start.
    // Fix round 3 (2026-12-04, shot 17): the (4.5, -3) palm ALSO stood on the
    // memorial camera's sightline (camera (3.36, 2.17, 0.05) -> memorial (4, 0, -6);
    // the palm is 3.2 m out on that line, so its trunk, radius 0.12-0.17 m,
    // subtended ~15% of the frame width as a full-height brown column x 62-78%,
    // hiding the thin flag pole behind it. The fix-1 rule "|x| 4.5-5 is outside
    // every camera" only holds for cameras facing +-z; the memorial camera looks
    // diagonally south-east, so its frustum crosses x 4.5 at z -3. The palm
    // moved east to (7.5, -3) (same height, lean, seed): trunk + worst west
    // frond tip project to x 122-211% at both shot-17 keys, and a sweep of all
    // 19 still frames (proj_fix3.py) proves it stays out of every other shot
    // too. The memorial camera and the stone/flag staging are UNCHANGED. ----
    R.add(mkPalm(-4.5, -3, 4.0, 0.08, 0.4));
    R.add(mkPalm(7.5, -3, 4.5, -0.06, 1.2));
    R.add(mkPalm(-5, 2, 3.5, -0.1, 2.0));
    R.add(mkPalm(5, 2, 4.0, 0.07, 2.8));

    // ---- trees: bands north + sides, never on the sea or the beach, never in the
    // palace footprint or the shot-3 camera corridor. Skipped trees still consume
    // their rng calls, so every other tree keeps its seeded position. ----
    const clearTree = (x: number, z: number) =>
      z < -2 || (x > -16 && x < 16 && z > 9 && z < 28) || (x > -4 && x < 4 && z > 7 && z < 14);
    {
      const trk = rng(SEED + 7000);
      const spots: [number, number, VegKind][] = [];
      for (const [cx, cz, kind] of [[-22, 10, "bamboo"], [22, 12, "bamboo"], [-30, 20, "tall"], [30, 18, "tall"]] as const) {
        for (let i = 0; i < 5; i++) spots.push([cx + (trk() - 0.5) * 5, cz + (trk() - 0.5) * 5, kind]);
      }
      for (let i = 0; i < spots.length; i++) {
        const [tx, tz, kind] = spots[i];
        const h = kind === "bamboo" ? 5 + trk() * 2 : 7;
        if (clearTree(tx, tz)) continue;
        const t = mkTree(kind, h, SEED + 7000 + i);
        t.position.set(tx, 0, tz); t.rotation.y = trk() * 6.28;
        R.add(t);
      }
    }
    const tr = rng(SEED);
    const kinds: VegKind[] = ["round", "fat", "tall", "round", "tall", "cone"];
    for (let i = 0; i < 40; i++) {
      const zone = i % 2;
      let x: number, z: number;
      if (zone === 0) { x = -70 + tr() * 150; z = 30 + tr() * 24; }
      else if (i % 4 < 2) { x = -70 + tr() * 45; z = -2 + tr() * 32; }
      else { x = 25 + tr() * 55; z = -2 + tr() * 32; }
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 4 + tr() * 2.5;
      const rot = tr() * 6.28;
      if (!clearTree(x, z)) {
        const t = mkTree(kind, h, SEED + 100 + i);
        t.position.set(x, 0, z); t.rotation.y = rot;
        R.add(t);
      }
    }
    // thicken the tree band right behind the palace (z 32..50) so the horizon
    // behind the gate is not a flat empty band
    for (let i = 0; i < 12; i++) {
      const x = -60 + tr() * 120, z = 32 + tr() * 18;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 5 + tr() * 3;
      const rot = tr() * 6.28;
      if (clearTree(x, z)) continue;
      const t = mkTree(kind, h, SEED + 900 + i);
      t.position.set(x, 0, z); t.rotation.y = rot;
      R.add(t);
    }
    // distant tree line on the horizon (the southern ones read as distant islands)
    const farR = rng(SEED + 5);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + farR() * 0.1, d = 130 + farR() * 60;
      const kind = farR() < 0.5 ? "tall" : "round", h = 12 + farR() * 8;
      const fx = Math.cos(a) * d, fz = Math.sin(a) * d;
      const t = mkTree(kind, h, SEED + i);
      t.position.set(fx, 0, fz);
      R.add(t);
    }
    // layered hill silhouettes on the horizon (unlit flat silhouettes, fog off)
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
      const x = -65 + br() * 145;
      const z = br() < 0.5 ? -2 + br() * 12 : 30 + br() * 22;
      const bh = 0.9 + br() * 0.8;
      if (!clearTree(x, z)) {
        const bush = mkTree("bush", bh, SEED + 500 + i);
        bush.position.set(x, 0, z);
        R.add(bush);
      }
    }

    // ---- grass tufts (instanced, sway in update) ----
    // No blade in the palace footprint, in the shot-3 camera's near field
    // (a 0.55 m blade 1-2 m from the lens reads as a giant cone), or on the
    // march line (x -4..4, z -7..-5: the widows walk there).
    const clearPath = (x: number, z: number): [number, number] => {
      if (x > -14 && x < 14 && z > 9 && z < 28) z = 8.5;
      if (x > -3 && x < 3 && z > 7 && z < 14) z = 6.5;
      if (x > -4 && x < 4 && z > -7 && z < -5) z = -7.6;
      return [x, z];
    };
    const gr = rng(SEED + 13);
    const bladeGeo = new THREE.ConeGeometry(0.20, 0.55, 4);
    bladeGeo.translate(0, 0.275, 0);
    const bladeM = new THREE.MeshLambertMaterial({ color: "#3A5A2A" });
    const dryM = new THREE.MeshLambertMaterial({ color: "#5A7A34", emissive: "#1E2A10" });
    const N_G = 400, N_D = 300;
    this.grassGreen = new THREE.InstancedMesh(bladeGeo, bladeM, N_G);
    this.grassDry = new THREE.InstancedMesh(bladeGeo, dryM, N_D);
    for (let i = 0; i < N_G; i++) {
      let x = -65 + gr() * 150; let z = 28 + gr() * 24;
      [x, z] = clearPath(x, z);
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      let x: number, z: number;
      if (i < 200) {
        x = -60 + gr() * 130; z = 30 + gr() * 12;
      } else if (i < 260) {
        x = -20 + gr() * 30; z = -2 + gr() * 3; // beach-edge band
      } else {
        x = -15 + gr() * 30; z = -12 + gr() * 10; // beach band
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
      let x = -20 + tr2() * 40, z = -11 + tr2() * 8;
      [x, z] = clearPath(x, z);
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    this.tufts.castShadow = false; this.tufts.receiveShadow = true; this.tufts.frustumCulled = false; this.tufts.layers.set(NOINK); R.add(this.tufts);

    // ---- birds: brown birds with a real body + wide wings, flap in update ----
    const birdM = lam("birdKal", () => ({ color: "#4A3428", emissive: "#241608", side: THREE.DoubleSide }));
    const br2 = rng(SEED + 55);
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 1.0), birdM);
        w.position.z = s * 0.45; g.add(w);
      }
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.5), birdM);
      g.add(body);
      g.scale.setScalar(1.0);
      g.position.set(-50 + br2() * 80, 26 + br2() * 8, -12 + br2() * 30);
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
      mat.color.setScalar(phase === "night" ? 0.6 : 0.95);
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
    // ---- torches flicker (flame scale + glow pulse) ----
    for (const tor of this.torches) {
      const fl = 1 + 0.15 * Math.sin(t * 9 + tor.ph) + 0.08 * Math.sin(t * 17 + tor.ph * 2);
      tor.flame.scale.set(fl, 1 + 0.2 * Math.sin(t * 11 + tor.ph), fl);
      (tor.glow.material as THREE.SpriteMaterial).opacity = 0.75 + 0.2 * Math.sin(t * 9 + tor.ph);
    }
    // ---- gate banners wave (wind +x); they always stay visible: the gate stands
    // 1.9 m in front of the throne cameras, its pillars ~60 deg off-axis, so the
    // banners never hang at the camera plane. ----
    for (let i = 0; i < this.banners.length; i++) {
      const b = this.banners[i];
      b.rotation.x = 0.06 * Math.sin(t * 1.6 + i * 1.9);
      b.rotation.z = 0.04 * Math.sin(t * 1.3 + i);
    }
    // ---- the sea: foam strips slide +x along the shoreline and pulse; swell
    // rollers bob and drift. ----
    for (let i = 0; i < this.foam.length; i++) {
      const strip = this.foam[i], base = this.foamBase[i];
      let x = base.x + t * 0.6;
      x = ((x + 22) % 44 + 44) % 44 - 22;
      strip.position.x = x;
      (strip.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.2 * Math.sin(t * 1.5 + base.ph);
    }
    for (let i = 0; i < this.swell.length; i++) {
      const roll = this.swell[i];
      roll.position.y = 0.06 + 0.04 * Math.sin(t * 0.9 + i * 1.7);
      roll.position.x = -10 + i * 6 + t * 0.4;
      if (roll.position.x > 30) roll.position.x -= 60;
    }
    // ---- the fleet: ships rock gently (max ~1.5 deg) ONLY in the wide sea shots
    // (1, 12, 15, 18). In the deck shots (8, 9, 10, 11, 13, 14) they are STATIC:
    // the characters stand on the deck in world coordinates. Ship 1 sails away
    // south in shot 15 (ship1Z15); the other two stay at anchor. ----
    const rock = id === 1 || id === 12 || id === 15 || id === 18;
    const rockA = (ph: number) => (rock ? Math.sin(t * 0.8 + ph) * 0.026 : 0);
    const rockB = (ph: number) => (rock ? Math.sin(t * 0.6 + ph * 1.3) * 0.013 : 0);
    this.ship1.position.set(-8, 0, id === 15 ? ship1Z15(f) : -28);
    this.ship1.rotation.set(rockB(0), 0, rockA(0));
    this.ship2.position.set(8, 0, -30);
    this.ship2.rotation.set(rockB(2), 0, rockA(2));
    this.acehShip.position.set(4, 0, -22);
    this.acehShip.rotation.set(rockB(4), 0, rockA(4));
    // ---- sails sway, flags wave (wind +x) ----
    for (const s of this.sails) s.m.rotation.z = 0.03 * Math.sin(t * 1.2 + s.ph);
    for (const fl of this.flags) fl.m.rotation.y = 0.15 * Math.sin(t * 2.0 + fl.ph);
    this.memFlag.rotation.y = 0.15 * Math.sin(t * 2.0 + 1.1);
    // ---- the charge (shot 12 only): the three sampans surge south with boatZ12;
    // the rowers (cast.ts) stand on them at the same z, so nobody floats or sinks. ----
    const bz = boatZ12(f);
    const boatPos: [number, number][] = [[0, bz], [-2.5, bz + 2], [2.5, bz + 2]];
    for (let i = 0; i < this.boats.length; i++) {
      this.boats[i].visible = id === 12;
      this.boats[i].position.set(boatPos[i][0], 0, boatPos[i][1]);
    }
    // ---- shot-only props ----
    this.davisTable.visible = id === 8;
    this.sacks.visible = id === 15;
    this.memorial.visible = id === 17;
    // ---- birds fly +x across the sky ----
    for (const b of this.birds) {
      const d = b.userData as { off: number; speed: number; y0: number; z: number; ph: number };
      const x = -60 + ((t * d.speed + d.off) % 150);
      b.position.set(x, d.y0 + Math.sin(t * 0.8 + d.ph) * 1.2, d.z);
      const flap = 0.45 * Math.sin(t * 6 + d.ph);
      (b.children[0] as THREE.Mesh).rotation.x = 0.4 + flap;
      (b.children[1] as THREE.Mesh).rotation.x = -0.4 - flap;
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
