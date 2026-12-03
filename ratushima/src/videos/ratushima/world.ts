// The Kalingga diorama as one three.js scene: the sandstone + teak + ijuk palace
// north, the crossroads at (0, 0, -2) with the GOLD BAG in the middle, the market
// stalls at the corners, the alun-alun, palms and bamboo at the edges.
// All from code (boxGeometry, cylinders, canvas-painted textures). NO GLB props anywhere.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Deterministic seeded layout (seed 20261204). Wind blows +x. Torches burn in every
// palace and crossroads shot (emissive flame + glow, flickering with sin(t)).
// NO map table, NO coast, NO fort, NO ships (this video has none of those: the story
// lives at the palace, the crossroads, the alun-alun and the market).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, stoneHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, clamp01 } from "./story";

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
/** gold glow for the bag: the same radial falloff, gold instead of orange. */
const goldGlowTex = () => ctex("goldGlow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,215,80,0.95)"); gr.addColorStop(0.5, "rgba(255,190,60,0.4)"); gr.addColorStop(1, "rgba(255,180,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
/** painted banner: PURPLE field (Kalingga, not Majapahit red), gold border, gold sun emblem. */
const bannerTex = () => ctex("bannerKalingga", 128, 256, (g) => {
  g.fillStyle = "#4A2440"; g.fillRect(0, 0, 128, 256);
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

/** striped market roof: faded red-white or green-cream bands, painted on canvas. */
const stripeRoofTex = (key: string, a: string, b: string) => ctex(key, 128, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 16, 0, 16, 128); }
  g.fillStyle = "rgba(0,0,0,0.08)";
  for (let i = 0; i < 8; i += 2) g.fillRect(i * 16, 0, 2, 128);
});
/** a market kiosk, from code: wooden counter + 4 posts + sloped STRIPED cloth roof +
 *  bright goods on the counter. Faces +z (toward the plaza centre) before rotY. */
const mkKiosk = (x: number, z: number, rotY: number, roofA: string, roofB: string, key: string) => {
  const g = new THREE.Group();
  const woodM = new THREE.MeshLambertMaterial({ color: "#6B4A2A", emissive: "#241608" });
  const clothM = new THREE.MeshLambertMaterial({ map: stripeRoofTex(key, roofA, roofB), emissive: "#2E1408", side: THREE.DoubleSide });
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
  // ---- the gold bag (the key prop, fixed at (0, 0, -2), never moves) ----
  private bagBody: THREE.Mesh; private bagCoins: THREE.Group; private bagGlow: THREE.Sprite; private bagPool: THREE.Mesh;
  // ---- the stone table + coins + keris (shot 5 only) ----
  private tableSet: THREE.Group;
  // ---- time-lapse weather (shots 9-11) ----
  private leaves: THREE.InstancedMesh;
  private leavesBase: { x: number; z: number; ph: number; speed: number }[] = [];
  private rain: THREE.InstancedMesh;
  private rainBase: { x: number; z: number; ph: number }[] = [];
  private puddles: THREE.Group;
  private wildGrass: THREE.Group;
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

    // ---- ground: grass + packed-earth roads ----
    const b = new Batch();
    M.grass = lam("grassKal", () => ({ map: grassHD(), color: "#4A5A3A" }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // the crossroads roads: packed light earth #A8885A with speckles + cart ruts.
    const roadTex = ctex("roadKal", 512, 512, (g, r) => {
      g.fillStyle = "#A8885A"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = ["#96804F", "#B89A68", "#8A744A", "#C8AC74"][Math.floor(r() * 4)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
      }
      for (let i = 0; i < 8; i++) {
        g.strokeStyle = "rgba(90,70,40,0.45)"; g.lineWidth = 2 + r() * 2; g.beginPath();
        let x = r() * 512, y = r() * 512; g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 160; g.lineTo(x, y); }
        g.stroke();
      }
    });
    roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(2, 6);
    const roadM = new THREE.MeshLambertMaterial({ map: roadTex });
    // north-south road: x -2..2, z -30..12 (from the palace gate to the south fields)
    const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(4, 42), roadM);
    roadNS.rotation.x = -Math.PI / 2; roadNS.position.set(0, 0.02, -9); roadNS.receiveShadow = true;
    R.add(roadNS);
    // east-west road: x -30..30, z -4..0
    const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(60, 4), roadM);
    roadEW.rotation.x = -Math.PI / 2; roadEW.position.set(0, 0.02, -2); roadEW.receiveShadow = true;
    R.add(roadEW);
    // edge stones at the four corners of the intersection, so the crossroads read as a built place
    const edgeM = lam("edgeStone", () => ({ map: stoneHD(), color: "#8A8A7A" }));
    for (const [ex, ez] of [[-2.6, -4.6], [2.6, -4.6], [-2.6, 0.6], [2.6, 0.6]] as const) {
      b.add(boxGeo(V(ex - 0.25, 0, ez - 0.25), V(ex + 0.25, 0.18, ez + 0.25), 0), edgeM);
    }
    // ---- foreground road props (FIX fix-round batch 1, parent scores 7.5 shots 1/2/6):
    // the near road (z -8..-5) was bare cracked dirt, leaving 35-45% of the frame
    // empty at the bottom of the road shots even after the camera was tightened.
    // Flat stones, dry grass tufts and one broken clay pot now texture the verges
    // and the road edges in the lower half of the frame. All sit OFF the walking
    // line (x +-0.9..3.2, never x 0) so no walker or the prince (shot 12, x 0)
    // ever steps on one; all are south of the intersection (z <= -5.2) so they
    // never crowd the bag at (0, 0, -2) or the throne cameras (which look north).
    // The two flat road stones at (+-0.9, -7.5/-6.9) are only 0.12 tall: they read
    // as road texture in the bottom strip, never as obstacles.
    for (const [x, z, h] of [[-2.4, -8.2, 0.24], [2.5, -7.6, 0.28], [-2.4, -6.2, 0.22],
      [3.2, -5.8, 0.26], [0.9, -7.5, 0.12], [-0.9, -6.9, 0.12]] as const) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.3), edgeM);
      s.position.set(x, h / 2, z); s.rotation.y = rng(SEED + 23 + x * 5 + z * 3)() * 0.9; s.castShadow = true;
      R.add(s);
    }
    const dryGrassM = new THREE.MeshLambertMaterial({ color: "#8A7A4A", emissive: "#2A2210" });
    for (const [x, z] of [[2.7, -6.6], [-2.2, -5.4], [2.3, -5.2]] as const) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 6), dryGrassM);
      tuft.position.set(x, 0.25, z); tuft.rotation.z = (rng(SEED + 31 + x * 7 + z * 5)() - 0.5) * 0.3;
      R.add(tuft);
    }
    // one broken clay pot, tipped on its side at the west verge, with two shards
    const potM = new THREE.MeshLambertMaterial({ color: "#A85A3A", emissive: "#2A0E06" });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.42, 10), potM);
    pot.position.set(-2.6, 0.16, -6.8); pot.rotation.z = Math.PI / 2 - 0.25; pot.rotation.y = 0.6;
    pot.castShadow = true; R.add(pot);
    for (const [dx, dz, ry] of [[0.35, 0.25, 0.4], [-0.3, 0.3, 1.1]] as const) {
      const shard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.12), potM);
      shard.position.set(-2.6 + dx, 0.03, -6.8 + dz); shard.rotation.y = ry; R.add(shard);
    }

    // ---- palace: SANDSTONE + TEAK + IJUK (Kalingga, NOT Majapahit red brick) ----
    // Three sandstone terraces rising north, a teak hall on top with tiered ijuk roofs
    // and a gold finial. The throne sits on the first terrace at (0, 1.2, 14.5).
    const sandM = lam("sandPalace", () => ({ map: stoneHD(), color: "#C8A878" }));
    const sandDarkM = lam("sandPalaceDark", () => ({ map: stoneHD("stoneDarkKal"), color: "#A8885A" }));
    const teakM = lam("teakPalace", () => ({ map: stoneHD("teakKal"), color: "#4A3426", emissive: "#2A1A10" }));
    const ijukM = lam("ijukRoof", () => ({ map: stoneHD("ijukKal"), color: "#6A4A2A" }));
    const goldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
    // three terraces, base z 14..24, centred x 0
    b.add(boxGeo(V(-8, 0, 14), V(8, 1.2, 24), 0), sandM);
    b.add(boxGeo(V(-6, 1.2, 15), V(6, 2.4, 23), 0), sandM);
    b.add(boxGeo(V(-4, 2.4, 16), V(4, 3.6, 22), 0), sandM);
    // teak hall on top: dark wood chamber + tiered ijuk roofs
    b.add(boxGeo(V(-2, 3.6, 17), V(2, 6.1, 21), 0), teakM);
    b.add(boxGeo(V(-2.4, 6.1, 16.6), V(2.4, 6.7, 21.4), 0), ijukM);
    b.add(boxGeo(V(-1.8, 6.7, 17.2), V(1.8, 7.2, 20.8), 0), ijukM);
    b.add(boxGeo(V(-1.2, 7.2, 17.8), V(1.2, 7.6, 20.2), 0), ijukM);
    b.add(new THREE.ConeGeometry(0.18, 0.6, 8), goldM,
      new THREE.Matrix4().compose(V(0, 7.9, 19), new THREE.Quaternion(), V(1, 1, 1)));
    // hall doorway: tall ARCHED double door with a gold sun emblem, warm slit of
    // lamplight down the middle (same door grammar as the Majapahit shrine, re-cut
    // for Kalingga: the arch + sun is the 7th-century Java door, not a brick candi).
    const doorTex = ctex("doorWoodKal", 128, 256, (g) => {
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
      g.strokeStyle = "#D9A441"; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.beginPath(); g.moveTo(64 + Math.cos(a) * 16, 72 + Math.sin(a) * 16); g.lineTo(64 + Math.cos(a) * 22, 72 + Math.sin(a) * 22); g.stroke();
      }
      const grad = g.createLinearGradient(58, 0, 70, 0);
      grad.addColorStop(0, "rgba(255,144,64,0)");
      grad.addColorStop(0.5, "rgba(255,144,64,0.55)");
      grad.addColorStop(1, "rgba(255,144,64,0)");
      g.fillStyle = grad; g.fillRect(58, 96, 12, 160);
    });
    const doorM = lam("hallDoor", () => ({ map: doorTex, side: THREE.DoubleSide }));
    b.add(quad(V(-0.9, 3.6, 16.98), V(0.9, 3.6, 16.98), V(0.9, 5.4, 16.98), V(-0.9, 5.4, 16.98)), doorM);
    // stairs from the yard (z 10.5) to the first terrace (z 14, y 1.2): full-height
    // steps, ascending from the yard to the terrace top.
    for (let i = 0; i < 4; i++) {
      const sy = i * 0.3, sz = 10.5 + i * 0.9 + 0.9;
      b.add(boxGeo(V(-1.5, 0, sz - 0.9), V(1.5, sy + 0.3, sz), 0), sandM);
    }
    // throne on the first terrace (y 1.2), at (0, 1.2, 14.2..15.1): stepped dais +
    // wider seat + red cushion + gold front edge + armrests with gold caps + a tall
    // back in 3 narrowing tiers + a gold sun disc with 8 rays on the back + a gold
    // finial on top. From the low hero camera it looms above the queen.
    b.add(boxGeo(V(-1.3, 1.2, 13.9), V(1.3, 1.45, 15.3), 0), sandM);
    b.add(boxGeo(V(-1.0, 1.45, 14.2), V(1.0, 1.95, 15.1), 0), sandDarkM);
    const cushionM = lam("cushionKal", () => ({ color: "#B03A30" }));
    b.add(boxGeo(V(-0.85, 1.95, 14.3), V(0.85, 2.15, 15.0), 0), cushionM);
    b.add(boxGeo(V(-1.05, 1.8, 14.15), V(1.05, 1.95, 14.3), 0), goldM);
    b.add(boxGeo(V(-1.0, 1.95, 14.3), V(-0.8, 2.5, 15.0), 0), sandDarkM);
    b.add(boxGeo(V(0.8, 1.95, 14.3), V(1.0, 2.5, 15.0), 0), sandDarkM);
    b.add(boxGeo(V(-1.02, 2.5, 14.3), V(-0.78, 2.62, 15.0), 0), goldM);
    b.add(boxGeo(V(0.78, 2.5, 14.3), V(1.02, 2.62, 15.0), 0), goldM);
    b.add(boxGeo(V(-0.95, 1.95, 14.7), V(0.95, 3.2, 15.1), 0), sandDarkM);
    b.add(boxGeo(V(-0.7, 3.2, 14.75), V(0.7, 4.1, 15.05), 0), sandDarkM);
    b.add(boxGeo(V(-0.45, 4.1, 14.8), V(0.45, 4.95, 15.0), 0), sandDarkM);
    // FIX fix-round batch 1 (parent score 7.5, shots 3 and 4): the old disc (r 0.28
    // at y 3.65, right at Shima's head-top level) sat directly behind her crown and
    // competed with it. Now smaller (r 0.2) and raised to the top tier (y 4.35),
    // clearly above her crown, still reading as the throne's gold sun.
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), goldM,
      new THREE.Matrix4().compose(V(0, 4.35, 14.88), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), V(1, 1, 1)));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rayQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a));
      const rayP = V(Math.sin(a) * 0.3, 4.35 + Math.cos(a) * 0.3, 14.86);
      b.add(new THREE.BoxGeometry(0.07, 0.2, 0.04), goldM,
        new THREE.Matrix4().compose(rayP, rayQ, V(1, 1, 1)));
    }
    b.add(new THREE.ConeGeometry(0.12, 0.35, 4), goldM,
      new THREE.Matrix4().compose(V(0, 5.12, 14.9), new THREE.Quaternion(), V(1, 1, 1)));
    // wooden gate (gapura kayu) at z 9: two teak pillars + lintel + tiered ijuk roof.
    // The gate stands 0.3 m in front of the throne cameras (z 9.2): the pillars sit
    // ~84 deg off-axis, outside the frame, so they never block the queen.
    b.add(boxGeo(V(-4, 0, 9.5), V(-3, 5, 10.5), 0), teakM);
    b.add(boxGeo(V(3, 0, 9.5), V(4, 5, 10.5), 0), teakM);
    b.add(boxGeo(V(-4.5, 4.8, 9.5), V(4.5, 5.6, 10.5), 0), teakM);
    b.add(boxGeo(V(-3.6, 5.6, 9.7), V(3.6, 6.2, 10.3), 0), ijukM);
    b.add(boxGeo(V(-2.6, 6.2, 9.8), V(2.6, 6.7, 10.2), 0), ijukM);
    b.add(new THREE.ConeGeometry(0.15, 0.5, 8), goldM,
      new THREE.Matrix4().compose(V(0, 6.95, 10), new THREE.Quaternion(), V(1, 1, 1)));
    // low sandstone walls around the palace yard
    b.add(boxGeo(V(-16, 0, 10), V(-14, 2, 28), 0), sandM);
    b.add(boxGeo(V(14, 0, 10), V(16, 2, 28), 0), sandM);
    b.add(boxGeo(V(-16, 0, 26), V(16, 2, 28), 0), sandM);
    // purple banners hanging from the gate lintel, waving in update().
    // Painted canvas texture + unlit material so the banner always reads purple + gold.
    const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide });
    for (const bx of [-4.2, 4.2]) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), bannerMat);
      ban.position.set(bx, 3.6, 9.4);
      R.add(ban); this.banners.push(ban);
    }
    // torches: flanking the gate, the terrace, and the four crossroads corners
    for (const [tx, tz] of [[-5, 9], [5, 9], [-13, 12], [13, 12], [-5, 20], [5, 20], [-3.2, -5.2], [3.2, -5.2], [-3.2, 1.2], [3.2, 1.2]] as const) {
      const t = mkTorch(tx, tz);
      R.add(t.group); this.torches.push(t);
    }
    b.build(R);

    // ---- the GOLD BAG (the key prop, fixed at (0, 0, -2), NEVER moves) ----
    // A dull cloth sack #9A7040 + emissive #4A3010 (brightened from the bible's
    // #6A4A2A so the sack reads against the dark road; bible updated to match),
    // tied at the top, slightly bulging, gold coins peeking from its half-open
    // mouth. Emissive gold glow + a light pool on the ground pulse slowly (sin(t))
    // so the eye goes straight to the bag in every road shot. update() squashes it
    // in shots 13-14 (the prince steps on it), dims it in shot 10 (wet) and shot 11
    // (dusty), and shrinks it in shot 2 (close-up: the pool read as a huge flat
    // gold ellipse, fix-round batch 1).
    {
      const bag = new THREE.Group();
      const clothM = new THREE.MeshLambertMaterial({ color: "#9A7040", emissive: "#4A3010" });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), clothM);
      body.scale.set(1, 0.8, 1); body.position.y = 0.26; body.castShadow = true;
      bag.add(body); this.bagBody = body;
      const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.12, 8), clothM);
      tie.position.y = 0.52; tie.rotation.z = 0.25; bag.add(tie);
      const coins = new THREE.Group();
      const coinM = new THREE.MeshBasicMaterial({ color: "#FFD23E" });
      for (let i = 0; i < 4; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 12), coinM);
        c.position.set(-0.1 + i * 0.07, 0.52, -0.06 + (i % 2) * 0.1);
        c.rotation.set(0.5, 0, 0.4 * (i - 1.5));
        coins.add(c);
      }
      bag.add(coins); this.bagCoins = coins;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: goldGlowTex(), color: new THREE.Color(1, 1, 1),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.setScalar(1.6); glow.position.y = 0.85; glow.layers.set(NOINK);
      bag.add(glow); this.bagGlow = glow;
      const poolM = new THREE.MeshBasicMaterial({ map: goldGlowTex(), color: new THREE.Color(1, 0.85, 0.4),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
      // FIX fix-round batch 1 (parent score 7.5, shot 2): the pool was r 0.95 and read
      // as a huge flat gold ellipse in the shot-2 close-up. r 0.7 + lower base opacity
      // (0.4, update) keeps it a light pool, not a painted disc.
      const pool = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), poolM);
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.035; pool.layers.set(NOINK);
      bag.add(pool); this.bagPool = pool;
      bag.position.set(0, 0, -2);
      R.add(bag);
    }

    // ---- the stone table + coins + keris (shot 5 only) ----
    // A sandstone table in the palace yard at (0, 0, 6): the thief reaches for the
    // coin pile on it while the guard's keris lies across the table, the warning.
    // The keris is a 3D prop (silver blade + dark hilt), never a drawn sword.
    {
      const ts = new THREE.Group();
      const sandM2 = lam("sandTable", () => ({ map: stoneHD(), color: "#C8A878" }));
      const tb = new Batch();
      tb.add(boxGeo(V(-0.9, 0.78, -0.55), V(0.9, 0.9, 0.55), 0), sandM2);
      tb.add(boxGeo(V(-0.75, 0, -0.4), V(-0.6, 0.78, 0.4), 0), sandM2);
      tb.add(boxGeo(V(0.6, 0, -0.4), V(0.75, 0.78, 0.4), 0), sandM2);
      tb.build(ts);
      const coinM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
      const cr = rng(SEED + 500);
      for (let i = 0; i < 12; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 12), coinM);
        const layer = i < 6 ? 0 : i < 10 ? 1 : 2;
        c.position.set((cr() - 0.5) * 0.35, 0.915 + layer * 0.026, 0.1 + (cr() - 0.5) * 0.3);
        ts.add(c);
      }
      for (let i = 0; i < 5; i++) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 12), coinM);
        c.position.set(-0.6 + cr() * 1.2, 0.915, -0.4 + cr() * 0.8);
        ts.add(c);
      }
      // the keris lies diagonally across the table, blade pointing south-west.
      // FIX fix-round batch 1 (parent score 7.0, shot 5): the old keris was a thin
      // Lambert box (#C8CCD2, emissive #3A3A3A) that read nearly black in the dusk
      // light, and its dark cylinder hilt read as a solid black block, so the whole
      // prop read as a black axe head, not a blade. The new keris is a WAVY blade
      // (keris luk, flat ShapeGeometry with a pointed tip, UNLIT bright silver
      // #E8ECF0 so it always reads silver) + a small dark wood grip along the
      // blade axis + a gold collar ring between grip and blade.
      // FIX fix-round 2 (parent, shot 5 still f508): the batch-1 blade STILL read
      // as a sliver, because rotation.x -PI/2 COMBINED with rotation.y 0.5 does
      // not lay the blade flat: three.js XYZ Euler composes as Rx*Ry, so the
      // 0.5 rad yaw pitches the tip 0.37 m DOWN through the tabletop (verified
      // in node with three.js: tip (0.78,0,0) maps to (0.685,-0.374,0)). Only
      // ~0.09 m of blade ever cleared the table. Now the diagonal is baked into
      // the geometry (rotateZ 0.5) and the mesh has NO rotation.y, so the blade
      // truly lies flat; rotation.x -PI/2 + 0.12 pitches the tip UP ~0.06 m so it
      // rests above the coins at the table's far corner instead of sinking into
      // the table. Blade 1.05 long (was 0.78) x 0.096 wide (was ~0.06), grip
      // slimmed (r 0.022/0.03, length 0.12, was 0.028/0.038 x 0.16) so the silver
      // reads and the dark grip no longer dominates.
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, -0.04);
      bladeShape.lineTo(0.2, -0.05); bladeShape.lineTo(0.4, -0.04); bladeShape.lineTo(0.6, -0.05);
      bladeShape.lineTo(0.8, -0.04); bladeShape.lineTo(1.05, 0);
      bladeShape.lineTo(0.8, 0.04); bladeShape.lineTo(0.6, 0.05); bladeShape.lineTo(0.4, 0.04);
      bladeShape.lineTo(0.2, 0.05); bladeShape.lineTo(0, 0.04);
      bladeShape.closePath();
      const bladeGeo2 = new THREE.ShapeGeometry(bladeShape);
      bladeGeo2.rotateZ(0.5); // the diagonal, baked in: the mesh itself stays flat
      const blade = new THREE.Mesh(bladeGeo2, new THREE.MeshBasicMaterial({ color: "#E8ECF0", side: THREE.DoubleSide }));
      blade.rotation.x = -Math.PI / 2 + 0.12; // flat on the table, tip lifted ~0.06 above it
      blade.position.set(-0.32, 0.945, 0.02);
      blade.castShadow = true;
      ts.add(blade);
      const gripM = new THREE.MeshLambertMaterial({ color: "#3A2410", emissive: "#140A04" });
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.12, 8), gripM);
      grip.rotation.z = Math.PI / 2; grip.rotation.y = 0.5;
      grip.position.set(-0.4, 0.95, 0.08);
      ts.add(grip);
      const collarM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 8), collarM);
      collar.rotation.z = Math.PI / 2; collar.rotation.y = 0.5;
      collar.position.set(-0.31, 0.95, 0.04);
      ts.add(collar);
      // the table glow sprite: FIX fix-round batch 1 (parent score 7.0, shot 5) -
      // the old glow (scale 1.2, full opacity, y 1.25) sat between the camera and
      // the thief and washed his whole figure to flat yellow (body without outline,
      // face unreadable). Now small (0.6), dim (opacity 0.5), low (y 1.05, just
      // above the coins): a glint on the gold, not a wash over the figure.
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: goldGlowTex(), color: new THREE.Color(1, 1, 1),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
      glow.scale.setScalar(0.6); glow.position.y = 1.05; glow.layers.set(NOINK);
      ts.add(glow);
      ts.position.set(0, 0, 6);
      ts.visible = false;
      R.add(ts); this.tableSet = ts;
    }

    // ---- market: three kiosks at the crossroads corners (ENVIRONMENT_BIBLE) ----
    // North-west (-8, -8), north-east (8, -8), south-west (-8, 4), striped roofs
    // (faded red-white, green-cream), facing the crossroads. They stand at the
    // portrait frame's edge in the road wides (safely out of frame, never cropped)
    // and read in the background of the low shot-13 close-up.
    R.add(mkKiosk(-8, -8, 0.93, "#B04A3A", "#E8DCC8", "roofRW1"));
    R.add(mkKiosk(8, -8, -0.93, "#5A7A4A", "#E8DCC8", "roofGC1"));
    R.add(mkKiosk(-8, 4, 2.21, "#B04A3A", "#E8DCC8", "roofRW2"));

    // ---- trees: palms + bamboo at the square's edges, bands north + south ----
    // Hand-placed clusters (ENVIRONMENT_BIBLE): palm groves (-24, -18) and (24, -16),
    // bamboo (-22, 10) and (22, 12), one shade tree (-6, -10) near the crossroads.
    // No tree may stand on a road, in the palace footprint, in the shot-1 camera
    // corridor (x -8..8, z -17..-2), or in the shot-12 tracking corridor (x -4..4,
    // z -18..-6). Skipped trees still consume their rng calls, so every other tree
    // keeps its seeded position.
    const clearTree = (x: number, z: number) =>
      (Math.abs(x) < 2.5 && z > -30 && z < 12) || (Math.abs(z + 2) < 2.5 && x > -30 && x < 30) ||
      (x > -14 && x < 14 && z > 9 && z < 28) ||
      (x > -8 && x < 8 && z > -17 && z < -2) || (x > -4 && x < 4 && z > -18 && z < -6) ||
      (Math.hypot(x + 8, z + 8) < 3) || (Math.hypot(x - 8, z + 8) < 3) || (Math.hypot(x + 8, z - 4) < 3);
    {
      const trk = rng(SEED + 7000);
      const spots: [number, number, VegKind][] = [];
      for (const [cx, cz, kind] of [[-24, -18, "palm"], [24, -16, "palm"], [-22, 10, "bamboo"], [22, 12, "bamboo"]] as const) {
        for (let i = 0; i < 5; i++) spots.push([cx + (trk() - 0.5) * 5, cz + (trk() - 0.5) * 5, kind]);
      }
      spots.push([-6, -10, "tall"]);
      for (let i = 0; i < spots.length; i++) {
        const [tx, tz, kind] = spots[i];
        const h = kind === "palm" ? 6 + trk() * 2 : kind === "bamboo" ? 5 + trk() * 2 : 7;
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
      const x = -70 + tr() * 150;
      const z = zone === 0 ? 30 + tr() * 24 : -45 + tr() * 37;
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
    // distant tree line on the horizon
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
      const z = br() < 0.5 ? -42 + br() * 34 : 30 + br() * 22;
      const bh = 0.9 + br() * 0.8;
      if (!clearTree(x, z)) {
        const bush = mkTree("bush", bh, SEED + 500 + i);
        bush.position.set(x, 0, z);
        R.add(bush);
      }
    }

    // ---- grass tufts (instanced, sway in update) ----
    // No blade on the roads, on the palace terraces, or within 0.8 m of the gold
    // bag (the bag must read clean), and none in the low shot-13 camera's near
    // field (a 0.55 m blade 1-2 m from the lens reads as a giant cone).
    const clearPath = (x: number, z: number): [number, number] => {
      if (Math.abs(x) < 2.2 && z > -30 && z < 12) x = (x < 0 ? -1 : 1) * (2.2 + (2.2 - Math.abs(x)));
      if (Math.abs(z + 2) < 2.2 && x > -30 && x < 30) z = z < -2 ? z - 1.2 : z + 1.2;
      if (x > -14 && x < 14 && z > 9 && z < 28) z = 8.5;
      if (Math.hypot(x, z + 2) < 0.9) { const a = Math.atan2(z + 2, x) || 0; x = Math.cos(a) * 0.9; z = -2 + Math.sin(a) * 0.9; }
      if (x > 0.5 && x < 3.5 && z > -5.5 && z < -2.5) z = -5.6;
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
      let x = -65 + gr() * 150; let z = gr() < 0.5 ? -45 + gr() * 41 : 30 + gr() * 24;
      [x, z] = clearPath(x, z);
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      let x: number, z: number;
      if (i < 200) {
        x = -60 + gr() * 130; z = gr() < 0.5 ? -30 + gr() * 28 : 30 + gr() * 12;
      } else if (i < 260) {
        x = -20 + gr() * 30; z = -11 + gr() * 7; // roadside foreground band
      } else {
        x = -15 + gr() * 30; z = -12 + gr() * 10; // alun-alun band around the crossroads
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

    // ---- time-lapse weather (shots 9-11, hidden otherwise) ----
    // Shot 9: falling leaves around the crossroads (40 instanced planes, orange-brown).
    {
      const leafGeo = new THREE.PlaneGeometry(0.16, 0.11);
      const leafM = new THREE.MeshBasicMaterial({ color: "#B07A3A", side: THREE.DoubleSide });
      const lr = rng(SEED + 800);
      const leaves = new THREE.InstancedMesh(leafGeo, leafM, 40);
      for (let i = 0; i < 40; i++) {
        this.leavesBase.push({ x: -6 + lr() * 12, z: -8 + lr() * 12, ph: lr() * 6.28, speed: 0.4 + lr() * 0.4 });
      }
      leaves.frustumCulled = false; leaves.layers.set(NOINK); leaves.visible = false;
      R.add(leaves); this.leaves = leaves;
    }
    // Shot 10: night rain (120 instanced thin streaks) + puddles on the road.
    {
      const dropGeo = new THREE.BoxGeometry(0.02, 0.5, 0.02);
      const dropM = new THREE.MeshBasicMaterial({ color: "#8A9AB8", transparent: true, opacity: 0.55 });
      const rr = rng(SEED + 900);
      const rain = new THREE.InstancedMesh(dropGeo, dropM, 120);
      for (let i = 0; i < 120; i++) {
        this.rainBase.push({ x: -8 + rr() * 16, z: -10 + rr() * 16, ph: rr() * 6.28 });
      }
      rain.frustumCulled = false; rain.layers.set(NOINK); rain.visible = false;
      R.add(rain); this.rain = rain;
      const pud = new THREE.Group();
      const pudM = new THREE.MeshLambertMaterial({ color: "#5A6A7A", emissive: "#1A2430" });
      for (const [px, pz, pr] of [[-1.5, -4.5, 1.1], [2, 0.5, 0.9], [0.5, -5.5, 1.3], [-2.5, -0.5, 0.8]] as const) {
        const p = new THREE.Mesh(new THREE.CircleGeometry(pr, 20), pudM);
        p.rotation.x = -Math.PI / 2; p.position.set(px, 0.03, pz);
        pud.add(p);
      }
      pud.visible = false;
      R.add(pud); this.puddles = pud;
    }
    // Shot 11: wild grass grown around the bag + dust on it (glow dimmed in update).
    {
      const wg = new THREE.Group();
      const wgM = new THREE.MeshLambertMaterial({ color: "#8A7A4A", emissive: "#2E2410" });
      const wr = rng(SEED + 950);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + wr() * 0.5, d = 0.8 + wr() * 0.7;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.9, 4), wgM);
        cone.position.set(Math.cos(a) * d, 0.45, -2 + Math.sin(a) * d);
        cone.rotation.z = (wr() - 0.5) * 0.3;
        wg.add(cone);
      }
      wg.visible = false;
      R.add(wg); this.wildGrass = wg;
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
    // ---- torches flicker (flame scale + glow pulse); shot 15 (the verdict, night):
    // the torches DIM, the palace goes cold with the sentence.
    const torchDim = id === 15 ? 0.6 : 1;
    for (const tor of this.torches) {
      const fl = 1 + 0.15 * Math.sin(t * 9 + tor.ph) + 0.08 * Math.sin(t * 17 + tor.ph * 2);
      tor.flame.scale.set(fl, 1 + 0.2 * Math.sin(t * 11 + tor.ph), fl);
      (tor.glow.material as THREE.SpriteMaterial).opacity = (0.75 + 0.2 * Math.sin(t * 9 + tor.ph)) * torchDim;
    }
    // ---- gate banners wave (wind +x); hidden in the tight throne/yard shots
    // (3, 4, 15, 16, 17): the gate dressing does not fit those framings - the
    // banners hang at the camera plane and would read as strips cut at the edges.
    for (let i = 0; i < this.banners.length; i++) {
      const b = this.banners[i];
      b.visible = id !== 3 && id !== 4 && id !== 15 && id !== 16 && id !== 17;
      if (!b.visible) continue;
      b.rotation.x = 0.06 * Math.sin(t * 1.6 + i * 1.9);
      b.rotation.z = 0.04 * Math.sin(t * 1.3 + i);
    }
    // ---- the gold bag: glow pulses so the eye finds it; the bag SQUASHES in
    // shots 13-14 (the prince steps on it) and its glow dims when wet (shot 10)
    // or dusty (shot 11). The bag itself never moves: (0, 0, -2) in every shot.
    // FIX fix-round batch 1: the pool base opacity is 0.4 (was 0.55) and shot 2
    // (close-up) shrinks the glow + pool further (closeK 0.7), so the light pool
    // reads as a pool, not a huge flat gold ellipse.
    // FIX fix-round 2 (shot 8): the bag glow sprite (scale 1.6, additive) spans
    // 5.4 deg from the south camera, and the two middle back figures at (±0.8,
    // z 1.2) sat right at its edge, washed gold-white. In shot 8 the glow is
    // shrunk to 0.65 (halo radius 3.5 deg) AND the figures moved out to (±1.2,
    // z 1.9), 6.8 deg from the bag centre, so they stand clear of the halo.
    {
      const pulse = clamp01(0.75 + 0.25 * Math.sin(t * 2));
      const dimK = id === 10 ? 0.45 : id === 11 ? 0.7 : 1;
      const closeK = id === 2 ? 0.7 : 1;
      const shot8K = id === 8 ? 0.65 : 1;
      (this.bagGlow.material as THREE.SpriteMaterial).opacity = pulse * dimK;
      this.bagGlow.scale.setScalar(1.6 * (1 + 0.15 * Math.sin(t * 2)) * closeK * shot8K);
      (this.bagPool.material as THREE.MeshBasicMaterial).opacity = 0.4 * pulse * dimK * closeK * shot8K;
      const squash = id === 13 || id === 14;
      this.bagBody.scale.set(squash ? 1.08 : 1, squash ? 0.62 : 0.8, squash ? 1.08 : 1);
      this.bagCoins.position.y = squash ? -0.07 : 0;
    }
    // ---- the stone table + coins + keris: shot 5 only ----
    this.tableSet.visible = id === 5;
    // ---- time-lapse weather: leaves (shot 9), rain + puddles (shot 10),
    // wild grass (shot 11). Each is a pure function of t, so stills are deterministic.
    this.leaves.visible = id === 9;
    if (id === 9) {
      for (let i = 0; i < this.leavesBase.length; i++) {
        const lf = this.leavesBase[i];
        const y = 3.5 - ((t * lf.speed + lf.ph) % 3.5);
        this.q.setFromEuler(new THREE.Euler(t * 2 + lf.ph, 0, Math.sin(t + lf.ph) * 0.6));
        this.m4.compose(this.v.set(lf.x + Math.sin(t + lf.ph) * 0.3, y, lf.z), this.q, this.sc.set(1, 1, 1));
        this.leaves.setMatrixAt(i, this.m4);
      }
      this.leaves.instanceMatrix.needsUpdate = true;
    }
    this.rain.visible = id === 10;
    this.puddles.visible = id === 10;
    if (id === 10) {
      for (let i = 0; i < this.rainBase.length; i++) {
        const dr = this.rainBase[i];
        const y = 4 - ((t * 6 + dr.ph * 4) % 4);
        this.q.setFromEuler(new THREE.Euler(0, 0, 0.1));
        this.m4.compose(this.v.set(dr.x, y, dr.z), this.q, this.sc.set(1, 1, 1));
        this.rain.setMatrixAt(i, this.m4);
      }
      this.rain.instanceMatrix.needsUpdate = true;
    }
    this.wildGrass.visible = id === 11;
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
