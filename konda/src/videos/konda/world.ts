// The Papua Selatan diorama as one three.js scene: savanna + wetland, seeded trees/grass/bushes,
// a stilt-house settlement, charred ground, a fire wall + embers + smoke columns, sky shader,
// fog = horizon colour, sun directional + shadows + rim light (via cardShade on the cast).
// NO GLB props anywhere: every element is built from code (boxGeometry, cylinders, icosahedrons,
// canvas-painted textures). update(id, f, camera) poses everything for shot `id` at frame f
// (pure function of id + f). Deterministic seeded layout (seed 20261108). Wind blows +x.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, roofHD, planksHD, water, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, fireU, fireFrontX, charEndX, flameU, smokeU, FIRE_ORIGIN, SEED, smooth, FIRE_START_F, ASH_START_F, HOSE_A, HOSE_B, SPROUT_START_F, HOPE_A, HOPE_B } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

const flameTex = () => ctex("flamePapua", 256, 512, (g) => {
  // layered flame tongues: dark red outer, orange mid, yellow core, pale heart.
  // Batch 3: each tongue is a WAVY ASYMMETRIC shape with a FORKED tip (two peaks, one leaning +x
  // with the wind) and a side notch — the old two-bezier teardrop read as a flat triangular sail.
  const flame = (cx: number, base: number, w: number, h: number, col: string, lean: number) => {
    const px = cx + lean * w; // main tip leans with the wind
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(cx - w / 2, base);
    g.bezierCurveTo(cx - w * 0.66, base - h * 0.34, cx - w * 0.5, base - h * 0.52, cx - w * 0.3, base - h * 0.68); // left lower bulge
    g.bezierCurveTo(cx - w * 0.16, base - h * 0.8, cx - w * 0.26, base - h * 0.88, cx - w * 0.08, base - h * 0.94); // left wave up to the small peak
    g.lineTo(px - w * 0.14, base - h * 0.86); // dip of the fork
    g.bezierCurveTo(px - w * 0.05, base - h * 1.02, px + w * 0.06, base - h * 1.04, px + w * 0.1, base - h * 0.92); // main peak
    g.bezierCurveTo(cx + w * 0.52, base - h * 0.72, cx + w * 0.6, base - h * 0.5, cx + w * 0.46, base - h * 0.34); // right upper bulge
    g.bezierCurveTo(cx + w * 0.36, base - h * 0.22, cx + w * 0.56, base - h * 0.12, cx + w / 2, base); // right notch down to base
    g.closePath(); g.fill();
  };
  g.clearRect(0, 0, 256, 512);
  flame(128, 500, 220, 380, "#C22E05", 0.1); // deep red outer (round 8): the old #D93A08 + HDR 1.8 bloomed to salmon pink
  flame(128, 500, 175, 335, "#FF6A00", -0.06);
  flame(118, 500, 120, 260, "#FFB800", 0.05);
  flame(118, 500, 60, 160, "#FFE98A", 0.02);
  // side tongues leaning +x (wind)
  flame(196, 500, 90, 200, "#FF6A00", 0.15);
  flame(60, 500, 80, 170, "#D93A08", 0.12);
});
const smokeTex = () => ctex("smokePapua", 256, 256, (g) => {
  // a VERTICAL COLUMN of stacked soft puffs (radial gradients fading to 0 at the edge):
  // the old solid hard-edged ellipses read as grey balloons, not rising smoke columns
  const puff = (cx: number, cy: number, r: number, a: number) => {
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, `rgba(120,118,130,${a})`);
    gr.addColorStop(0.7, `rgba(120,118,130,${(a * 0.7).toFixed(2)})`);
    gr.addColorStop(1, "rgba(120,118,130,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };
  g.clearRect(0, 0, 256, 256);
  puff(128, 210, 78, 0.9);
  puff(108, 140, 62, 0.85);
  puff(146, 90, 52, 0.8);
  puff(128, 34, 42, 0.75);
});
const charTex = () => ctex("charHD", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  // wobbly blob: the char patch fades out irregularly at its edges (never a straight rectangle)
  // Round 3: darker still (#211E1C, was #262423) — under the warm hope light the ash still rendered
  // as tan dry earth in S17/S18; a darker base keeps it reading as GREY ash in both phases.
  // Batch 6 round 2: base #211E1C -> #2A2521 and speckles finer + more numerous (1400 -> 2400,
  // radii 2+r*8 -> 1+r*4.5) — the old texture stretched over a 60 m plane turned its speckles
  // into metre-scale soft blobs and the base into a near-black void from the low S33/S34/S35
  // cameras (bottom 45-50% pure black). Still reads as blackened land, now with fine ash texture.
  g.fillStyle = "#2A2521";
  g.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2, rad = 248 * (0.84 + 0.14 * Math.sin(a * 3 + 1.3) + 0.05 * Math.sin(a * 7 + 0.5));
    const x = 256 + Math.cos(a) * rad, y = 256 + Math.sin(a) * rad * 0.94;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath(); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = ["#6A645E", "#7E786E", "#4A4540", "#948C80", "#5A544C"][Math.floor(r() * 5)];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 1 + r() * 4.5, 1 + r() * 3, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 60; i++) { // faint ember glints
    g.fillStyle = `rgba(255,${90 + Math.floor(r() * 60)},30,${0.3 + r() * 0.45})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 2.5, 0, 7); g.fill();
  }
  g.restore();
});

/** one cartoon tree as its own group (base at local 0,0,0), so corridor trees can char one by one */
const mkTree = (kind: VegKind, h: number, seed: number) => {
  const b = new Batch();
  addVeg(b, kind, 0, 0, 0, h, seed, 0);
  const g = new THREE.Group();
  b.build(g);
  return g;
};
/** charred tree: bare dark trunk + branches, no leaves */
const mkCharTree = (h: number, seed: number) => {
  const b = new Batch();
  const m = lam("charTrunk", () => ({ color: "#1E1B18" }));
  const r = rng(seed);
  const trunk = new THREE.CylinderGeometry(0.12, 0.22, h * 0.62, 6).translate(0, h * 0.31, 0);
  b.add(trunk, m);
  for (let i = 0; i < 3; i++) {
    const a = r() * Math.PI * 2, lean = 0.5 + r() * 0.5, bl = h * (0.25 + r() * 0.15);
    const br = new THREE.CylinderGeometry(0.05, 0.09, bl, 5).translate(0, bl / 2, 0);
    const mx = new THREE.Matrix4().makeRotationZ(lean * (i % 2 ? 1 : -1)).setPosition(Math.cos(a) * 0.1, h * (0.5 + r() * 0.15), Math.sin(a) * 0.1);
    b.add(br, m, mx);
  }
  const g = new THREE.Group();
  b.build(g);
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
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number }[] = [];
  private flames: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; back: THREE.Mesh; x: number; z: number; ph: number; h: number }[] = [];
  private shutter: THREE.Group | null = null; // window shutter of the mother's house (closes in shot 10)
  private smoke: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; x: number; z: number; k: number }[] = [];
  private embers: THREE.Points; private emberPos: Float32Array; private emberSeed: Float32Array;
  private ash: THREE.Points; private ashPos: Float32Array; private ashSeed: Float32Array;
  private charGround: THREE.Mesh;
  private grassGreen: THREE.InstancedMesh; private grassDry: THREE.InstancedMesh;
  private grassBase: { x: number; z: number; ph: number; s: number }[] = [];
  private grassDryBase: { x: number; z: number; ph: number; s: number }[] = [];
  private tufts: THREE.InstancedMesh; // small foreground tufts in the shot 6/8 corridor (fix pass)
  private tuftBase: { x: number; z: number; ph: number; s: number }[] = [];
  private corridor: { x: number; green: THREE.Group; charred: THREE.Group }[] = [];
  private scorch: { x: number; green: THREE.Group; charred: THREE.Group }[] = []; // savanna trees just north of the burn (z 16-30) that scorch when the front passes (round 3)
  private heroTrunks: { x: number; green: THREE.Group; charred: THREE.Group }[] = []; // shot 8 hero burnt trees at the flame band (round 8)
  private birds: THREE.Group[] = [];
  private sprout: THREE.Group; private sproutGlow: THREE.Sprite; private beam: THREE.Mesh; // warm light shaft over the sprout (hope)
  private steam: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; k: number }[] = []; // white steam where hose water hits embers (shot 13)
  private wisp: THREE.Mesh; private wispMat: THREE.MeshBasicMaterial; // last thin smoke thread (shot 16)
  private charBlobs: { m: THREE.Mesh; x: number }[] = []; // secondary scorched patches around the main strip
  private fallen: { g: THREE.Group; x: number }[] = []; // fallen branches on the charred ground
  private puddleTex: THREE.Texture;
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
    const discTex = () => ctex("sunDiscP", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloP", 256, 256, (g) => {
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
      morning: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.morning.cloud)),
      fire: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.fire.cloud)),
      smoke: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.smoke.cloud)),
      charred: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.charred.cloud)),
      hope: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.hope.cloud)),
    };
    for (let i = 0; i < 24; i++) { // batch 3 round 2: 24 (was 14) on TWO rings (inner 350-450 m, outer 500-650 m) — 14 evenly spaced clouds still left only ~1 cloud per 24° portrait fov, so S12/S19 skies read empty
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.morning[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40; // round 3: 170-290 m (was 130-220) — the round-2 clouds still left S12/S19 skies ~30% empty beige
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: savanna grass + wetland puddle + charred patch ----
    const b = new Batch();
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // wetland puddle (ENV: shallow water reflecting the sky, shot 1)
    this.puddleTex = water();
    this.puddleTex.wrapS = this.puddleTex.wrapT = THREE.RepeatWrapping;
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshLambertMaterial({ map: this.puddleTex, color: "#bcd8e8" }));
    puddle.rotation.x = -Math.PI / 2; puddle.position.set(-18, 0.03, 14); puddle.scale.set(11, 6, 1);
    puddle.receiveShadow = true; R.add(puddle);
    // (round 10: the reed cluster by the puddle was removed — the thin grey cylinders read as fence
    // poles, not reeds, and the puddle + villager + tree line already carry the shot)
    // distant tree line (background layer, low detail)
    const farR = rng(SEED + 5);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + farR() * 0.1, d = 130 + farR() * 60;
      const kind = farR() < 0.5 ? "tall" : "round", h = 12 + farR() * 8;
      let fx = Math.cos(a) * d, fz = Math.sin(a) * d;
      // Polish pass (shots 2/4): two far-ring trees sat on the S2/S4 head rays and read as a hat on
      // the villager (round h20 at ~(80,134), on the S02 ray) and a treetop bump above his hairline
      // (tall h14 at ~(30,154) + round h15 at ~(40,144), on the S04 ray) — verified by ray math.
      // The savanna wedge shift never caught them (they are 130-190 m out). Any far tree within 4 deg
      // of either head-ray azimuth (S02: 57.3 deg from camera (-8.84,-0.95); S04: 75.2 deg from
      // camera (-4.96,-1.64)) is rotated +10 deg around the origin, clear of the S02/S03/S04 rays.
      // The rng stream is untouched (the shift is computed from x/z only).
      const az2 = Math.atan2(fz + 0.95, fx + 8.84), az4 = Math.atan2(fz + 1.64, fx + 4.96);
      const dAz = (x: number, y: number) => { const dd = Math.abs(x - y) % (2 * Math.PI); return dd > Math.PI ? 2 * Math.PI - dd : dd; };
      if (dAz(az2, 57.3 * Math.PI / 180) < 4 * Math.PI / 180 || dAz(az4, 75.2 * Math.PI / 180) < 4 * Math.PI / 180) {
        const a2 = Math.atan2(fz, fx) + 10 * Math.PI / 180;
        fx = Math.cos(a2) * d; fz = Math.sin(a2) * d;
      }
      const t = mkTree(kind, h, SEED + i);
      t.position.set(fx, 0, fz);
      R.add(t);
    }
    // Differentiation pass: layered HILL silhouettes on the horizon (Sulawesi is hilly; Merauke is
    // flat savanna). Two layers of squashed spheres built from code, BEYOND the far tree ring
    // (130-190 m) so the trees layer in front of them. Fog hazes the far layer into valley haze
    // (morning fogFar 380 m: near hills ~60% fogged, far hills ~80%). Bases sit below y 0 so no
    // floating edge shows; they cast no shadows (plain meshes, castShadow false by default).
    const hillM1 = new THREE.MeshLambertMaterial({ color: "#4a6a4a" }); // near hills, deeper green
    const hillM2 = new THREE.MeshLambertMaterial({ color: "#7a9a8a" }); // far hills, hazy blue-green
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
    // savanna trees (seeded, never in the village rect)
    const tr = rng(SEED);
    const kinds: VegKind[] = ["round", "fat", "tall", "round", "tall", "cone"];
    for (let i = 0; i < 64; i++) {
      const x = -70 + tr() * 155, z = -45 + tr() * 90;
      if (x > -50 && x < -15 && z > -28 && z < 8) continue; // village
      if (x > -20 && x < 8 && z > -4 && z < 12) continue; // shot 2/3/4 camera lane (no canopy in the lens)
      if (x > -55 && x < -6 && z > 10 && z < 45) continue; // shot 1 low-camera wedge (round 8/10/11): trees here loom over the S1b lens — extended to 45 m after a savanna tree at ~(-42,41) still blobbed the top-right corner in round 10
      if (x > 6 && x < 65 && z > 0 && z < 16) continue; // fire corridor (own bands below) — round 12: was z < 13; savanna trees at z 13-16 sat just north of the flame band and a green one at ~(32,14) blobbed S08's top-left corner in front of the charred corridor trees
      if (x > 30 && x < 65 && z > -6 && z < 0) continue; // shot 6/8 east-camera lane (round 8): no tree within 2 m of the front-side cameras
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 5 + tr() * 5; // same tr() order as before (kind, then height) — the trees keep their exact shapes, only the scorch counterparts are added
      // Fix pass (batch 1, shots 3-4): three seeded trees sat on the S3/S4 cameras' head rays and
      // read as hats on the villager (~(6,22) cone, ~(2,28) fat, ~(20,36) round, verified by ray
      // math against all four S3/S4 camera keys). Any savanna tree inside the wedge between the two
      // extreme head rays (S4B west, S3A east, +/- 3.5 m canopy margin, z 12..42) is shifted west,
      // clear of both rays. The shift is computed from x/z only, so the seeded rng stream and every other tree is unchanged.
      const westEdge = -4.96 + 0.2637 * (z + 1.64) - 3.5, eastEdge = -6.5 + 0.7143 * (z + 1.5) + 3.5;
      const px = (z >= 12 && z <= 42 && x > westEdge && x < eastEdge) ? westEdge - 4 : x;
      // Fix pass (batch 2, shot 7): one seeded cone tree at ~(9.9,-7.3) sat dead on the S07 aerial
      // camera axis (verified by ray math: nx -0.14 at f568) and blocked the centre of the flame
      // wall. Any savanna tree within 4.5 m of the S07 camera ground axis (from (2.4,-21.1) to
      // (16,7), the aerialBurn7 look line), 8-25 m along it, is shifted west 12 m, clear of the
      // frame (re-checked: nx 2.46, out of frame). Same pattern as the batch-1 head-ray wedge.
      const ax0 = 2.41, az0 = -21.14, ax1 = 16, az1 = 7;
      const adx = ax1 - ax0, adz = az1 - az0, alen = Math.hypot(adx, adz);
      const along = ((px - ax0) * adx + (z - az0) * adz) / alen;
      const perp = ((px - ax0) * adz - (z - az0) * adx) / alen;
      const px2 = (along >= 8 && along <= 25 && Math.abs(perp) < 4.5) ? px - 12 : px;
      const t = mkTree(kind, h, SEED + 100 + i);
      t.position.set(px2, 0, z); t.rotation.y = tr() * 6.28;
      R.add(t);
      // round 3: savanna trees just north of the burn (x 8-63, z 16-30) SCORCH when the front passes
      // them — the old S15/S16 stills had a green tree wall directly behind the char strip, so the
      // scorched phase still read as green savanna. The fire's radiant heat browns/blackens the trees
      // at the burn's edge even though the char strip itself stops at z 24.
      if (px2 > 8 && px2 < 63 && z > 16 && z < 30) {
        const charred = mkCharTree(h, SEED + 600 + i);
        charred.position.set(px2, 0, z); charred.rotation.y = t.rotation.y; charred.visible = false;
        this.scorch.push({ x: px, green: t, charred });
        R.add(charred);
      }
    }
    // Differentiation pass (2026-12-02, wowo: Konda must not look like Papua): Sulawesi HILL FOREST,
    // denser, taller, fuller canopies than the Merauke savanna. NEW loop with its own rng stream
    // (SEED + 2000), so the seeded savanna layout above is untouched. Zones avoid every known
    // camera lane: north deep band (z 30..45, x 0..85 — forest beyond the burn, reads in aerials),
    // west band (x -70..-52, behind the village cameras), south band (z -45..-25, behind ALL south
    // cameras incl. the S07 aerial at z -21.1), east band (x 66..85, east of the fire corridor).
    // Nothing is placed in the S2/3/4 lane, the S1 wedge, the fire corridor, the S6/8 east lane,
    // the S07 foreground wedge, or the village rect. Head rays re-verified with
    // scripts/raycheck6.cjs before rendering.
    const dr = rng(SEED + 2000);
    const dKinds: VegKind[] = ["tall", "fat", "round", "tall", "round", "fat"];
    for (let i = 0; i < 36; i++) {
      const zone = i % 4;
      let x = 0, z = 0;
      if (zone === 0) { x = 0 + dr() * 85; z = 30 + dr() * 15; }          // north deep band
      else if (zone === 1) { x = -70 + dr() * 18; z = -45 + dr() * 90; }  // west band
      else if (zone === 2) { x = -70 + dr() * 155; z = -45 + dr() * 20; } // south band
      else { x = 66 + dr() * 19; z = -45 + dr() * 90; }                   // east band
      const kind = dKinds[Math.floor(dr() * dKinds.length)], h = 7 + dr() * 5; // taller: 7-12 m (savanna is 5-10 m)
      const t = mkTree(kind, h, SEED + 2000 + i);
      t.position.set(x, 0, z); t.rotation.y = dr() * 6.28;
      R.add(t);
    }
    // fire-corridor trees in 3 x-bands: green until the front passes, then charred
    const cr = rng(SEED + 77);
    for (let band = 0; band < 3; band++) {
      for (let i = 0; i < 6; i++) {
        const x = 10 + band * 18 + cr() * 14, z = 15 + cr() * 3, h = 3.5 + cr() * 2; // z>=15 + short (3.5-5.5 m): a background tree line behind the flames, never looming over the low S6/S8 cameras (round 4)
        const green = mkTree(cr() < 0.5 ? "round" : "tall", h, SEED + 300 + band * 10 + i);
        green.position.set(x, 0, z); green.rotation.y = cr() * 6.28;
        const charred = mkCharTree(h, SEED + 400 + band * 10 + i);
        charred.position.set(x, 0, z); charred.visible = false;
        this.corridor.push({ x, green, charred });
        R.add(green, charred);
      }
    }
    // hero burnt trees at the shot-8 flame band (round 8): tall trees standing IN the fire line at
    // x 48-49, z 4-5.5 — green until the front reaches them, then charred trunks with branches.
    // The old S08 still's "burnt trees" were just dry-grass cones; these are real trunks in frame.
    for (const [hx, hz, hh] of [[48, 4, 4.5], [49, 5.5, 5]] as const) {
      const green = mkTree("tall", hh, SEED + 950 + hx);
      green.position.set(hx, 0, hz);
      const charred = mkCharTree(hh, SEED + 960 + hx);
      charred.position.set(hx, 0, hz); charred.visible = false;
      this.heroTrunks.push({ x: hx, green, charred });
      R.add(green, charred);
    }
    // batch 3: two more charred trunks INSIDE the burn zone (z 9-11) so the scorched shots 14-16 have
    // black trunks in the midground, not just green savanna trees behind the char strip. They char when
    // the front passes them, like the corridor trees (same swap in update()).
    for (const [hx, hz, hh] of [[22, 9, 4.5], [27, 11, 5]] as const) {
      const green = mkTree("tall", hh, SEED + 970 + hx);
      green.position.set(hx, 0, hz);
      const charred = mkCharTree(hh, SEED + 980 + hx);
      charred.position.set(hx, 0, hz); charred.visible = false;
      this.corridor.push({ x: hx, green, charred });
      R.add(green, charred);
    }
    // bushes (seeded)
    const br = rng(SEED + 31);
    for (let i = 0; i < 34; i++) {
      const x = -65 + br() * 145, z = -42 + br() * 84;
      if (x > -50 && x < -15 && z > -28 && z < 8) continue;
      if (x > -20 && x < 8 && z > -4 && z < 12) continue; // shot 2/3/4 camera lane
      if (x > 6 && x < 65 && z > 0 && z < 16) continue; // fire corridor (round 12: was z < 13, same as trees)
      if (x > 30 && x < 65 && z > -6 && z < 0) continue; // shot 6/8 east-camera lane (round 8)
      const bush = mkTree("bush", 0.9 + br() * 0.8, SEED + 500 + i);
      bush.position.set(x, 0, z);
      R.add(bush);
    }
    // Fix pass (batch 2, shot 7): foreground bushes at the EDGES of the S07 aerial foreground
    // wedge (x 4..16, z -12..-2, between the camera and the fire line — verified by ray math:
    // these six land at |nx| 0.5..0.95 in the bottom band, so they frame the shot without blocking
    // the wall). The old still's bottom 40% was flat empty grass. z stays <= -4 so they never
    // enter the shot 2/3/4 camera lane (z -4..12) or the shot 6/8 east-camera lane (x 30..65).
    // Polish pass: 4 more bushes in the CENTRE of the wedge — the six edge bushes left the
    // centre-bottom bare (verified by ray math: (5,-9) nx 0.66 ny -0.82, (8,-7) nx 0.21 ny -0.58,
    // (7,-11) nx 0.07 ny -0.91, (11,-7) nx -0.28 ny -0.50, all in the bottom band).
    for (const [bx, bz, bs] of [[4, -8, 1.2], [6, -6, 1.0], [12, -10, 1.4], [14, -8, 1.1], [16, -6, 1.3], [10, -12, 1.0], [5, -9, 1.2], [8, -7, 1.0], [7, -11, 1.3], [11, -7, 1.1]] as const) {
      const bush = mkTree("bush", bs, SEED + 840 + Math.round(bx * 10 + bz));
      bush.position.set(bx, 0, bz);
      R.add(bush);
    }
    // near-zone foreground cluster (shot 1 aerial + shot 2/3 background): trees + bushes at z 30..36,
    // x -48..-38 — 40-50 m from the S1b camera, a distant tree line (round 10/11): the round-8/9 spots
    // (x -27..-19, z 12..20) sat on the view axis at 13-25 m and their canopies filled the top 34%;
    // the eastern trees are pulled west so no canopy sits cut off at the frame's right edge
    const nz = rng(SEED + 71);
    for (let i = 0; i < 6; i++) {
      const t = mkTree(nz() < 0.5 ? "round" : "tall", 4 + nz() * 2, SEED + 700 + i);
      t.position.set(-48 + nz() * 10, 0, 30 + nz() * 6); t.rotation.y = nz() * 6.28;
      R.add(t);
    }
    for (let i = 0; i < 10; i++) {
      const bush = mkTree("bush", 0.9 + nz() * 0.8, SEED + 720 + i);
      bush.position.set(-48 + nz() * 10, 0, 30 + nz() * 6);
      R.add(bush);
    }
    // foreground cluster for shot 9 (fix pass): trees + bushes south of the fire corridor, in the
    // crane's foreground — the old wide had 40% empty grass at the bottom of the frame
    const fg = rng(SEED + 83);
    for (const [fx, fz, fh] of [[32, -10, 5], [44, -8, 5]] as const) { // 5 m (round 4): the 7 m trees filled the bottom quarter of the S09 crane
      const t = mkTree("round", fh, SEED + 800 + Math.round(fx));
      t.position.set(fx + fg() * 2, 0, fz + fg() * 2); t.rotation.y = fg() * 6.28;
      R.add(t);
    }
    for (let i = 0; i < 4; i++) {
      const bush = mkTree("bush", 0.9 + fg() * 0.8, SEED + 820 + i);
      bush.position.set(28 + fg() * 20, 0, -12 + fg() * 6);
      R.add(bush);
    }
    // ---- stilt-house settlement (ENV_PERMUKIMAN): 4 houses, fronts face -z ----
    const plankWall = lam("plankWall", () => ({ map: planksHD(), color: "#d8c8a8" }));
    const zincRoof = lam("zincRoof", () => ({ map: roofHD("#8f97a8", true), side: THREE.DoubleSide }));
    const darkWin = lam("darkWin", () => ({ color: "#241f1c", side: THREE.DoubleSide })); // quads face +z; without this the windows/door are invisible from the front
    const winFrameM = lam("winFrame", () => ({ color: "#7A5A38" })); // window frame strips (fix pass)
    const winGlassM = new THREE.MeshBasicMaterial({ color: "#FFC46B", side: THREE.DoubleSide }); // warm lit glass
    const winShineM = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const postM = lam("postWood", () => ({ color: "#6e4b33" }));
    const house = (x: number, z: number, w: number, d: number, floorY = 1.2) => {
      const hw = w / 2, hd = d / 2, wallH = 2.4, ridge = floorY + wallH + 1.5, eave = floorY + wallH;
      for (const [px, pz] of [[-hw + 0.2, -hd + 0.2], [hw - 0.2, -hd + 0.2], [-hw + 0.2, hd - 0.2], [hw - 0.2, hd - 0.2], [0, -hd + 0.2], [0, hd - 0.2]] as const)
        b.add(boxGeo(V(x + px - 0.09, 0, z + pz - 0.09), V(x + px + 0.09, floorY, z + pz + 0.09)), postM);
      b.add(boxGeo(V(x - hw, floorY, z - hd), V(x + hw, floorY + 0.15, z + hd)), plankWall); // floor slab
      b.add(boxGeo(V(x - hw, floorY + 0.15, z - hd), V(x + hw, floorY + wallH, z - hd + 0.12)), plankWall); // front wall (-z)
      b.add(boxGeo(V(x - hw, floorY + 0.15, z + hd - 0.12), V(x + hw, floorY + wallH, z + hd)), plankWall); // back wall
      b.add(boxGeo(V(x - hw, floorY + 0.15, z - hd), V(x - hw + 0.12, floorY + wallH, z + hd)), plankWall);
      b.add(boxGeo(V(x + hw - 0.12, floorY + 0.15, z - hd), V(x + hw, floorY + wallH, z + hd)), plankWall);
      // roof: two sloped quads + gable triangles
      const o = 0.4;
      b.add(quad(V(x - hw - o, eave, z - hd - o), V(x + hw + o, eave, z - hd - o), V(x + hw + o, ridge, z), V(x - hw - o, ridge, z), 2, 1), zincRoof);
      b.add(quad(V(x + hw + o, eave, z + hd + o), V(x - hw - o, eave, z + hd + o), V(x - hw - o, ridge, z), V(x + hw + o, ridge, z), 2, 1), zincRoof);
      // windows (dark quads on the front wall) + door — with a frame, warm glass and a shine streak
      // (fix pass): the old bare dark quad read as a blank grey square
      const wz = z - hd - 0.02;
      for (const wx of [x - w * 0.28, x + w * 0.28]) {
        b.add(quad(V(wx - 0.45, floorY + 0.8, wz), V(wx + 0.45, floorY + 0.8, wz), V(wx + 0.45, floorY + 1.7, wz), V(wx - 0.45, floorY + 1.7, wz)), darkWin);
        // frame strips, proud of the wall around the window opening
        for (const [x0, x1, y0, y1] of [[wx - 0.53, wx - 0.44, floorY + 0.72, floorY + 1.78], [wx + 0.44, wx + 0.53, floorY + 0.72, floorY + 1.78], [wx - 0.53, wx + 0.53, floorY + 1.7, floorY + 1.78], [wx - 0.53, wx + 0.53, floorY + 0.72, floorY + 0.8]] as const)
          b.add(boxGeo(V(x0, y0, wz - 0.05), V(x1, y1, wz)), winFrameM);
        // warm glass (lit from inside) + white diagonal shine, just in front of the dark quad
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), winGlassM);
        glass.position.set(wx, floorY + 1.25, wz - 0.01); R.add(glass);
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.85), winShineM);
        shine.position.set(wx - 0.12, floorY + 1.25, wz - 0.02); shine.rotation.z = 0.45; R.add(shine);
      }
      b.add(quad(V(x - 0.45, floorY + 0.15, wz), V(x + 0.45, floorY + 0.15, wz), V(x + 0.45, floorY + 1.9, wz), V(x - 0.45, floorY + 1.9, wz)), darkWin);
      // steps up to the door
      b.add(boxGeo(V(x - 0.6, 0, z - hd - 0.7), V(x + 0.6, 0.35, z - hd)), plankWall);
      b.add(boxGeo(V(x - 0.6, 0.35, z - hd - 0.35), V(x + 0.6, 0.7, z - hd)), plankWall);
    };
    house(-32, -8, 7, 5); // mother's house (shots 10-11)
    // window shutter (left window, x -34.41..-33.51, y 2.0..2.9): hinged at the window's left edge,
    // open (swung out toward the camera) until f812, closes during shot 10, stays shut after
    const shutterM = lam("shutter", () => ({ color: "#8a7a5a" }));
    const shutterGeo = new THREE.BoxGeometry(0.92, 0.92, 0.06).translate(0.46, 0, 0);
    this.shutter = new THREE.Group();
    const shutterPanel = new THREE.Mesh(shutterGeo, shutterM);
    shutterPanel.castShadow = true;
    this.shutter.add(shutterPanel);
    // frame + slats on the panel (fix pass) so the shutter reads as a shutter, not a blank board
    const shFrameM = lam("shutterFrame", () => ({ color: "#6e5a42" }));
    for (const [x0, x1, y0, y1] of [[0.02, 0.9, 0.4, 0.46], [0.02, 0.9, -0.46, -0.4], [0.02, 0.1, -0.46, 0.46], [0.82, 0.9, -0.46, 0.46]] as const) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.03), shFrameM);
      strip.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.045);
      this.shutter.add(strip);
    }
    for (const sy of [-0.15, 0.15]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 0.03), shFrameM);
      slat.position.set(0.46, sy, -0.045);
      this.shutter.add(slat);
    }
    this.shutter.position.set(-34.41, 2.45, -10.56);
    R.add(this.shutter);
    house(-44, -18, 6, 4.5);
    house(-24, -20, 6.5, 4.5);
    house(-40, 2, 6, 4.5);
    // one big shade tree by the settlement + clothes line post pair
    const big = mkTree("round", 9, SEED + 900);
    big.position.set(-28, 0, -14); R.add(big);
    for (const px of [-36, -30]) b.add(boxGeo(V(px - 0.07, 0, -12.07), V(px + 0.07, 2.2, -12 + 0.07)), postM);
    b.build(R);

    // ---- grass tufts (instanced, sway in update) ----
    const gr = rng(SEED + 13);
    const bladeGeo = new THREE.ConeGeometry(0.09, 0.6, 4);
    bladeGeo.translate(0, 0.3, 0);
    // plain Lambert (the two-tone shade + ink pass turned the tiny cones into black spikes)
    const bladeM = new THREE.MeshLambertMaterial({ color: "#5F9A44" }); // differentiation: deeper forest green (was #6FA84E savanna lime)
    const dryM = new THREE.MeshLambertMaterial({ color: "#C8A85A" });
    const N_G = 520, N_D = 260; // polish pass: N_D 260 (was 220) — +40 small dry tufts below
    this.grassGreen = new THREE.InstancedMesh(bladeGeo, bladeM, N_G);
    this.grassDry = new THREE.InstancedMesh(bladeGeo, dryM, N_D);
    for (let i = 0; i < N_G; i++) {
      let x = -65 + gr() * 150, z = -42 + gr() * 86;
      if (x > -18 && x < 3 && z > -7 && z < 5) { x = -30 + gr() * 10; z = 20 + gr() * 20; } // keep the shot 2/3 lens clear of giant foreground blades
      if (x > 18 && x < 62 && z > -4 && z < 6) { x = -60 + gr() * 10; z = 25 + gr() * 15; } // shot 6/8 tracking corridor
      if (x > -40 && x < -28 && z > -16 && z < -8) { x = -55 + gr() * 10; z = 30 + gr() * 10; } // shot 10/11 camera zone
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      let x = 2 + gr() * 62, z = 0.5 + gr() * 11;
      if (x < 6) x = 6 + gr() * 20; // keep dry tufts out of the shot 3/4 cameras
      if (x > 18 && x < 62 && z > -3 && z < 5) { x = 64 + gr() * 10; z = 0.5 + gr() * 11; } // shot 6/8 tracking corridor (dry spikes read as debris up close)
      this.grassDryBase.push({ x, z, ph: gr() * 6.28, s: 0.8 + gr() * 1.0 });
    }
    for (let i = 0; i < 40; i++) {
      // Polish pass (shots 8/9): small dry-season tufts in the NEW S08/S09 foreground wedge
      // (x 14..30, z -1..1) — the ground right in front of the new front-view S08 camera and the
      // S09 watcher camera. Deliberately NORTH of the S06 tracking lane (z -4..-2.5) so the S06
      // glide is not cluttered, and small (0.3-0.5 m) so they read as dry grass, not debris.
      // Separate loop after the main dry loop so the corridor guard above does not relocate them.
      const x = 14 + gr() * 16, z = -1 + gr() * 2;
      this.grassDryBase.push({ x, z, ph: gr() * 6.28, s: 0.5 + gr() * 0.3 });
    }
    for (const m of [this.grassGreen, this.grassDry]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    // ---- small foreground tufts in the shot 6/8 tracking corridor (fix pass): low grass the camera
    // glides past — fills the empty foreground without looming over the lens (0.28 m tall, >= 2 m from the lane)
    const tuftGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
    tuftGeo.translate(0, 0.14, 0);
    const tuftM = new THREE.MeshLambertMaterial({ color: "#6AA84E" }); // differentiation: deeper green (was #7AB85A)
    const N_T = 700; // polish pass (shots 7/8/9/11): 700 (was 520) — +180 for the bare foreground wedges below
    this.tufts = new THREE.InstancedMesh(tuftGeo, tuftM, N_T);
    const tr2 = rng(SEED + 55);
    for (let i = 0; i < 90; i++) {
      const x = 14 + tr2() * 52, z = -8 + tr2() * 2; // z -8..-6: 2-4 m south of the S6/S8 camera lane (z -4..-2.5)
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    for (let i = 0; i < 100; i++) {
      // round 8: denser (was 60 over x 15..65) + concentrated x 30..50 — the S6/S8 front-side
      // cameras stand east of the runner, so their foreground is this strip, not the old lane
      // round 9: extended to x 56 — the S08 camera's foreground wedge (x 50-54) had no tufts at all
      const x = 30 + tr2() * 26, z = -0.5 + tr2() * 2;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    for (let i = 0; i < 80; i++) {
      // round 8: shot 1 foreground — low grass between the S1b camera and the strolling villager
      // round 10: 80 (was 60) concentrated along the camera axis (x -12..-7, z 4..6.5) — the frame
      // wedge at 3-5 m is only ~2 m wide, so most of the old spread never showed in frame
      const x = -12 + tr2() * 5, z = 4 + tr2() * 2.5;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 1.0 + tr2() * 0.8 });
    }
    for (let i = 0; i < 40; i++) {
      // round 10: hero foreground tufts for shot 8 — big grass clumps (0.42-0.7 m) in the S08
      // camera's foreground wedge (x 48..56, z -1..2); the round-9 still showed only 3 small tufts
      // across a bottom half of bare grass
      // round 11: widened west to x 46 — the round-10 tufts clustered at the bottom-right and the
      // bottom-left stayed bare
      const x = 46 + tr2() * 10, z = -1 + tr2() * 3;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 1.5 + tr2() * 1.0 });
    }
    for (let i = 0; i < 90; i++) {
      // batch 3: foreground tufts for shot 12 — the S12 camera stands south of the crew (z -6..-7)
      // looking north, so its foreground is z -5..0, x -22..0; the old still had 50% bare grass there
      // round 2: 90 (was 50) + extended to z -6 (closer to the camera) — the round-1 still's bottom
      // 30% was still bare grass; 50 tufts over 110 m² was too sparse
      const x = -22 + tr2() * 22, z = -6 + tr2() * 6;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.7 });
    }
    for (let i = 0; i < 120; i++) {
      // Fix pass (batch 2, shot 7): foreground tufts for the S07 aerial — the old still's bottom
      // 40% was flat empty grass. The wedge x 2..18, z -14..-2 is the ground between the aerial
      // camera (2.4, 11.7, -21.1) and the fire line (verified by ray math: this zone fills the
      // frame's bottom band, |nx| < 0.95, ny -0.95..-0.3). It is unburned grass ahead of the front
      // (the fire is north of it, z 3..9), so tufts + bushes are the honest fill here — NOT charred
      // ground, which would break continuity (char only exists where the front has passed).
      const x = 2 + tr2() * 16, z = -14 + tr2() * 12;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.8 + tr2() * 0.9 });
    }
    for (let i = 0; i < 80; i++) {
      // Polish pass (shots 8/9): foreground wedge for the NEW S08 camera (23.6, 1.6, 0, looking NW)
      // and the S09 watcher camera (28.7, 1.6, -1.9, looking NW) — both stand south of the fire line
      // and their bottom band is the ground at z -4..1, x 14..30. The old loops covered z -8..-6 and
      // z -0.5..1.5 only, so the band between them (the closest ground to the lens) was bare grass.
      // Unburned grass ahead of the front (the fire is north, z 3..9) — tufts, not char.
      const x = 14 + tr2() * 16, z = -4 + tr2() * 5;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.8 + tr2() * 0.8 });
    }
    for (let i = 0; i < 60; i++) {
      // Polish pass (shot 11): foreground wedge for the S11 crane (41.5, 2.5, -3.8, looking NW) — the
      // bottom band is the ground at z -4..-0.5, x 30..48, and the old loops left its centre bare.
      // Unburned grass ahead of the front (charEndX is 32.2 at f945, so only the strip's west edge
      // has char — the crane's foreground is green grass by continuity).
      const x = 30 + tr2() * 18, z = -4 + tr2() * 3.5;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.8 + tr2() * 0.8 });
    }
    for (let i = 0; i < 40; i++) {
      // Polish pass (shot 7): BIG tufts for the S07 aerial foreground — the 120 small tufts read as
      // thin spikes from 12 m up, so the bottom band still looked flat. These are 2-3x scale (0.6-0.9 m
      // tall) and read as real grass clumps from the aerial height, same wedge x 2..18, z -14..-2.
      const x = 2 + tr2() * 16, z = -14 + tr2() * 12;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 2.0 + tr2() * 1.0 });
    }
    this.tufts.castShadow = false; this.tufts.receiveShadow = true; this.tufts.frustumCulled = false; this.tufts.layers.set(NOINK); R.add(this.tufts);

    // ---- charred ground (grows with the fire front) ----
    // Round 2: the strip is up to 36 m deep (was 20), centred z 6 -> z -12..24 at full spread, so the
    // S14-16 cameras standing on/over it see ash edge to edge instead of green across the top.
    this.charGround = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: charTex(), transparent: true, alphaTest: 0.35 }));
    this.charGround.rotation.x = -Math.PI / 2; this.charGround.receiveShadow = true; this.charGround.visible = false;
    R.add(this.charGround);
    // secondary scorched patches around the main strip (batch 3): the aerial (S14) read as one thin
    // black strip in a green field; these irregular blobs make the burn a landscape. Each appears when
    // the fire front passes its x.
    const charM = new THREE.MeshLambertMaterial({ map: charTex(), transparent: true, alphaTest: 0.35 });
    for (const [bx, bz, bw, bd, rot] of [[20, 9, 12, 8, 0.4], [40, 2, 16, 10, -0.3], [52, 10, 14, 9, 0.7], [14, -2, 10, 7, 1.1]] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), charM);
      m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(bx, 0.045, bz); m.scale.set(bw, bd, 1);
      m.receiveShadow = true; m.visible = false;
      this.charBlobs.push({ m, x: bx });
      R.add(m);
    }
    // fallen branches on the charred ground (batch 3): shot 15's beat is "one fallen branch" — it was
    // never built. Three dark branch groups, each a main limb + 1-2 twigs, appearing once the front passes.
    const branchM = lam("branchChar", () => ({ color: "#1E1B18" }));
    for (const [fx, fz, fl, rot] of [[26, 4, 1.8, 0.9], [30, 8, 1.4, -0.5], [38, 2, 2.1, 0.2]] as const) {
      const g = new THREE.Group();
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, fl, 6), branchM);
      limb.rotation.z = Math.PI / 2; limb.rotation.y = rot; limb.position.y = 0.08;
      g.add(limb);
      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, fl * 0.5, 5), branchM);
      twig.rotation.z = Math.PI / 2; twig.rotation.y = rot + 0.7; twig.position.set(Math.cos(rot) * fl * 0.2, 0.1, -Math.sin(rot) * fl * 0.2);
      g.add(twig);
      g.position.set(fx, 0, fz);
      g.visible = false;
      this.fallen.push({ g, x: fx });
      R.add(g);
    }

    // ---- fire: flame cards along the fire line ----
    // OPAQUE layered volumes (fix pass): alphaTest cutout, never a translucent card — the old
    // transparent cards let tree trunks show THROUGH the flame. Two cards per slot (front bright +
    // back larger/darker, offset) so the wall has depth.
    const ftex = flameTex();
    const fr = rng(SEED + 21);
    for (let i = 0; i < 64; i++) { // round 9: 64 slots @ 0.85 m (was 40 @ 1.4 m) — the front-side S6/S8 wedge only caught ~2 slots, so the wall read sparse with edge flames cut off; denser slots overlap into a continuous wall
      const mat = new THREE.MeshBasicMaterial({ map: ftex, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide });
      mat.color.setRGB(1.3, 0.85, 0.35); // HDR, just over the bloom threshold (round 8): the old 1.8/1.2/0.5 bloomed the whole flame white-pink
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.4), mat);
      m.layers.set(NOINK); m.visible = false;
      const bmat = new THREE.MeshBasicMaterial({ map: ftex, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide });
      bmat.color.setRGB(1.0, 0.55, 0.22); // round 8: darker back layer, was 1.35/0.75/0.3 (also blooming pink)
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), bmat);
      bm.layers.set(NOINK); bm.visible = false;
      this.flames.push({ m, mat, back: bm, x: FIRE_ORIGIN[0] + i * 0.85, z: FIRE_ORIGIN[2] + (fr() - 0.5) * 6, ph: fr() * 6.28, h: 1.4 + fr() * 1.1 });
      R.add(m); R.add(bm);
    }
    // ---- smoke columns ----
    const stex = smokeTex();
    const sr = rng(SEED + 33);
    // Polish pass (shots 7/8/9/11): 24 columns @ 2.4 m (was 18 @ 3.0 m) + a second row of 8
    // behind the fire line (z 15, x 10..31) so the smoke reads as a layered wall, not wisps — at
    // f568 only 3 of 18 columns were in frame (the rest drifted +x out of the aerial's view) and
    // the S11 crane saw almost no smoke behind the wall. The second row stays in the visible
    // zone (x 10..31) and reads as a smoke bank behind the flames.
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: stex, transparent: true, depthWrite: false, opacity: 0.5, color: "#9a9aa2" }); // darker grey (was #c8c8c8): reads against the orange fire sky
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK); m.visible = false;
      // Batch 2 fix: k was i/12, so the few columns active early (small front, shot 7) all sat at
      // nearly the same rise phase (u ~0.7-0.9, opacity ~0.06-0.18, near-invisible ghosts). Golden-ratio
      // spacing spreads the active columns across the whole rise cycle, so at any frame at least one
      // column is low and dense. Only the phasing changes; the rise itself is untouched.
      // Fix pass (batch 2, shot 7): 18 columns @ 3.0 m spacing (was 12 @ 3.6 m) — at f568 only 3
      // columns were active (x < frontX + 6), and the densest one hid behind the KONDA keyword, so
      // the smoke read as one faint smudge. Now 4-5 columns are active at f568 and they span the
      // full burn (x 8..59) at full spread, so the smoke wall reads across the frame.
      this.smoke.push({ m, mat, x: FIRE_ORIGIN[0] + i * 2.4, z: FIRE_ORIGIN[2] + (sr() - 0.5) * 7, k: (i * 0.618) % 1 });
      R.add(m);
    }
    for (let i = 0; i < 8; i++) { // second row, behind the fire line (z 15): a smoke bank north of the flames
      const mat = new THREE.MeshBasicMaterial({ map: stex, transparent: true, depthWrite: false, opacity: 0.5, color: "#9a9aa2" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK); m.visible = false;
      this.smoke.push({ m, mat, x: 10 + i * 3.0, z: 15 + (sr() - 0.5) * 4, k: (i * 0.618 + 0.31) % 1 });
      R.add(m);
    }
    // ---- steam where the hose water hits the embers (shot 13, batch 3) ----
    // white smokeTex puffs rising from the spray impact point (31.5, 0, 4)
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: stex, transparent: true, depthWrite: false, opacity: 0, color: "#f0f0f0" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.layers.set(NOINK); m.visible = false;
      this.steam.push({ m, mat, k: i / 3 });
      R.add(m);
    }
    // ---- last thin smoke thread over the cooling embers (shot 16, batch 3) ----
    // one narrow wisp at the ember focus (35.5, 0, 5.5); the tall smoke columns rise out of the low
    // S16 frame, so the shot's "last smoke thread" was invisible.
    this.wispMat = new THREE.MeshBasicMaterial({ map: stex, transparent: true, depthWrite: false, opacity: 0, color: "#d8d8dc" }); // round 4: pale (was #9a9aa2) — a medium-grey wisp was invisible against the medium-grey charred sky; a pale smoke thread reads against the dark sky
    this.wisp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.wispMat);
    this.wisp.layers.set(NOINK); this.wisp.visible = false;
    R.add(this.wisp);
    // ---- embers + ash (points) ----
    // Round 2: the old PointsMaterial had NO map, so every ember rendered as a hard-edged SQUARE
    // (S15's floating orange tiles) and at size 0.14 they were huge near the camera. Now a soft radial
    // disc texture + half the size, so they read as glowing dots, not tiles.
    const mkPoints = (n: number, color: string, size: number) => {
      const pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
      const er = rng(SEED + n);
      for (let i = 0; i < n; i++) { seed[i * 3] = er(); seed[i * 3 + 1] = er(); seed[i * 3 + 2] = er(); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color, size, map: discTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false; pts.layers.set(NOINK);
      return { pts, pos, seed };
    };
    const e = mkPoints(220, "#FFB347", 0.07);
    this.embers = e.pts; this.emberPos = e.pos; this.emberSeed = e.seed; R.add(this.embers);
    const a = mkPoints(160, "#8A8580", 0.05);
    this.ash = a.pts; this.ashPos = a.pos; this.ashSeed = a.seed;
    (this.ash.material as THREE.PointsMaterial).blending = THREE.NormalBlending;
    (this.ash.material as THREE.PointsMaterial).opacity = 0.7;
    R.add(this.ash);
    // ---- sprout (shot 17-18): two pointed leaves + bud on a short stem, in the ash at (34, 0, 4) ----
    // Batch 3 rebuild from scratch: the old sprout was 3 flattened spheres on a pale stem — it read as
    // a flat green plate / mushroom / small table. The new one is a real two-leaf sprout: a short green
    // stem, two POINTED leaves (bezier leaf shapes, tips curving up-out) and a centre bud.
    this.sprout = new THREE.Group();
    const sproutM = lam("sprout", () => ({ color: "#357A26" })); // round 3: deeper green (was #4A9A3F — still washed to pale yellow under the warm hope light + beam)
    const sproutM2 = lam("sprout2", () => ({ color: "#6AB85E" })); // lighter bud
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.18, 6), sproutM);
    stem.position.y = 0.09; this.sprout.add(stem);
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.06, 0.05, 0.09, 0.14, 0.05, 0.24); // right edge up to the tip
    leafShape.bezierCurveTo(0.02, 0.28, -0.01, 0.28, -0.03, 0.24); // pointed tip
    leafShape.bezierCurveTo(-0.07, 0.14, -0.05, 0.05, 0, 0); // left edge back to the base
    const leafGeo = new THREE.ShapeGeometry(leafShape);
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(leafGeo, sproutM);
      (leaf.material as THREE.Material).side = THREE.DoubleSide;
      leaf.position.set(side * 0.015, 0.16, 0);
      leaf.rotation.z = side * -0.55; // tips curve up and outward
      leaf.rotation.y = side * 0.25;
      this.sprout.add(leaf);
    }
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), sproutM2);
    bud.position.y = 0.2; this.sprout.add(bud);
    this.sprout.position.set(34, 0, 4); this.sprout.visible = false;
    R.add(this.sprout);
    this.sproutGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1.2, 0.85, 0.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 })); // round 4b: haloTex (was discTex) — discTex is a hard-edged disc (gradient only in the outer 10%), which read as a pale moon behind the sprout in S18; haloTex falls off smoothly from the centre, so the glow is a soft halo
    this.sproutGlow.position.set(34, 0.6, 4); this.sproutGlow.scale.setScalar(0.7); this.sproutGlow.visible = false; // round 3: 0.7 (was 1.2) — the 1.2 m glow filled 95% of the S18 frame and read as a giant pale disc/moon behind the sprout; now a soft halo around it
    this.sproutGlow.layers.set(NOINK);
    R.add(this.sproutGlow);
    // warm light shaft over the sprout (hope, batch 3): a tall soft beam, additive, leaning slightly
    const beamTex = ctex("beamWarm", 128, 512, (g) => {
      const v = g.createLinearGradient(0, 0, 0, 512);
      v.addColorStop(0, "rgba(255,230,170,0.85)"); v.addColorStop(0.7, "rgba(255,220,150,0.25)"); v.addColorStop(1, "rgba(255,210,130,0)");
      g.fillStyle = v; g.fillRect(0, 0, 128, 512);
      g.globalCompositeOperation = "destination-in";
      const h = g.createLinearGradient(0, 0, 128, 0);
      h.addColorStop(0, "rgba(0,0,0,0)"); h.addColorStop(0.5, "rgba(0,0,0,1)"); h.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = h; g.fillRect(0, 0, 128, 512);
      g.globalCompositeOperation = "source-over";
    });
    this.beam = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 7), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, side: THREE.DoubleSide }));
    this.beam.position.set(34, 3.5, 4); this.beam.rotation.z = 0.12; this.beam.visible = false;
    this.beam.layers.set(NOINK);
    R.add(this.beam);
    // ---- birds: dark chevrons (two thin boxes), flap in update ----
    // Batch 4 fix: wings used to span along x (the flight direction), so from below a bird
    // read as a thin 0.89 x 0.12 dash. Wings now span z (perpendicular to flight), so from
    // below/side a bird reads as a proper chevron.
    // Shot 20 fix (batch 5): the still showed only 2 birds as tiny 40-60 px dashes, and the
    // flock is spread over a 150 m loop, so at any instant only 2-3 birds are near a camera.
    // 12 birds now (6 appended, same rng stream, so birds 0-5 are unchanged), wings bigger
    // (0.30 chord, 0.55 long) and the whole group scaled 1.6x (span 1.74 m, chord 0.48 m),
    // so a bird at 20-25 m reads 130-170 px wide with a visible wing surface, not a dash.
    // A 1.7 m wingspan is a big heron/eagle, cartoon-plausible as a fleeing-flock silhouette.
    const birdM = lam("bird", () => ({ color: "#2A2A2A", side: THREE.DoubleSide }));
    const br2 = rng(SEED + 55);
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.03, 0.55), birdM);
        w.position.z = s * 0.27; g.add(w);
      }
      g.scale.setScalar(1.6);
      g.position.set(-50 + br2() * 80, 14 + br2() * 10, -12 + br2() * 30);
      g.userData = { off: br2() * 140, speed: 3 + br2() * 2, y0: g.position.y, z: g.position.z, ph: br2() * 6.28 };
      this.birds.push(g); R.add(g);
    }
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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
    const uFire = fireU(f), frontX = fireFrontX(f), charX = charEndX(f);
    // char depth grows with the burn (round 2): 36 m at full spread (z -12..24), proportional while the
    // fire is still spreading, so the patch stays wider than deep. The old fixed 20 m left green grass
    // across the top of the S14-16 frames and let char blobs overhang onto green (green rim, S16).
    // Fix pass (batch 2, shot 11): 0.65/7 (was 0.55/6) — the S11 crane's foreground bottom showed
    // green where char should already reach; the cap (36 m at full spread) is unchanged, so shots
    // 13-16 and 28/36/37 keep their full-spread ash edge to edge, only the growth phase widens.
    const cw = Math.max(0, charX - FIRE_ORIGIN[0]);
    const cd = Math.min(36, cw * 0.65 + 7);
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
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
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[phase].bounce); TONE.uSat.value = LOOK[phase].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (colour = horizon colour), sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = phase === "fire" || phase === "hope";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      const base = this.cloudBase[i];
      m.position.set(base.x + t * 1.5, base.y, base.z);
      if (m.position.x > 750) m.position.x -= 1500;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[phase][i % 4];
    }
    // ---- wetland shimmer ----
    this.puddleTex.offset.x = t * 0.004; this.puddleTex.offset.y = Math.sin(t * 0.5) * 0.01;
    // ---- grass sway (wind +x) + grass burning away inside the char zone ----
    // Round 2: the old code never burned the GREEN grass, so green cones poked through the ash in S14-16
    // and the S13 foreground read as green grass on a burn. Grass inside the char strip (x from the fire
    // origin to the front, z within the char depth) is consumed once the fire has passed it.
    const inChar = (x: number, z: number) => f >= FIRE_START_F && x >= FIRE_ORIGIN[0] && x < frontX - 2 && z > FIRE_ORIGIN[2] - cd / 2 && z < FIRE_ORIGIN[2] + cd / 2;
    for (let i = 0; i < this.grassBase.length; i++) {
      const g = this.grassBase[i];
      const s = g.s * (inChar(g.x, g.z) ? 0.001 : 1);
      this.q.setFromAxisAngle(V(0, 0, 1), 0.07 * Math.sin(t * 1.6 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(s, s, s));
      this.grassGreen.setMatrixAt(i, this.m4);
    }
    this.grassGreen.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.grassDryBase.length; i++) {
      const g = this.grassDryBase[i];
      const burned = f >= FIRE_START_F && g.x >= FIRE_ORIGIN[0] && g.x < frontX ? 0.001 : 1; // round 8 + round 2: dry grass is consumed where the flames stand — the old ungated `x < frontX` also burned the grass west of the fire origin before the fire even started
      this.q.setFromAxisAngle(V(0, 0, 1), 0.09 * Math.sin(t * 1.8 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s * burned, g.s * burned, g.s * burned));
      this.grassDry.setMatrixAt(i, this.m4);
    }
    this.grassDry.instanceMatrix.needsUpdate = true;
    // ---- foreground tufts sway (wind +x) ----
    for (let i = 0; i < this.tuftBase.length; i++) {
      const g = this.tuftBase[i];
      const s = g.s * (inChar(g.x, g.z) ? 0.001 : 1);
      this.q.setFromAxisAngle(V(0, 0, 1), 0.1 * Math.sin(t * 1.9 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(s, s, s));
      this.tufts.setMatrixAt(i, this.m4);
    }
    this.tufts.instanceMatrix.needsUpdate = true;
    // ---- charred ground grows with the fire (never shrinks: charEndX is monotonic now) ----
    this.charGround.visible = cw > 0.5 && id >= 5; // Konda: fire starts in shot 5 (was Papua shot 3)
    if (this.charGround.visible) {
      this.charGround.position.set(FIRE_ORIGIN[0] + cw / 2, 0.04, FIRE_ORIGIN[2]);
      this.charGround.scale.set(cw, cd, 1); // round 2: depth cd (36 m at full spread, z -12..24) — the old fixed 20 m left green across the top of S14-16
    }
    for (const b of this.charBlobs) b.m.visible = this.charGround.visible && frontX > b.x;
    for (const br of this.fallen) br.g.visible = this.charGround.visible && frontX > br.x;
    // ---- window shutter closes during shot 10 (f812-906), open before, shut after ----
    if (this.shutter) this.shutter.rotation.y = 1.35 * (1 - smooth((f - 1272) / 88)); // Konda shot 15 (was Papua shot 10, f812-906)
    // ---- corridor trees char when the front passes them (frontX is monotonic now, so a tree that
    // charred NEVER turns green again — the old `&& uFire > 0` let trees un-char as fireU decayed) ----
    for (const tr of this.corridor) {
      const charred = frontX > tr.x + 2;
      tr.green.visible = !charred; tr.charred.visible = charred;
    }
    // ---- savanna trees at the burn's north edge scorch too (round 3) ----
    for (const tr of this.scorch) {
      const charred = frontX > tr.x + 2;
      tr.green.visible = !charred; tr.charred.visible = charred;
    }
    // ---- hero trunks char as soon as the front reaches them (round 8) ----
    for (const tr of this.heroTrunks) {
      const charred = frontX > tr.x - 1;
      tr.green.visible = !charred; tr.charred.visible = charred;
    }
    // ---- flames: active band behind the front, flickering, leaning +x ----
    // Batch 3: flameScale is flameU(f) — full through the fire + smoke phases, beaten back in shot 13,
    // ZERO from the charred phase (shot 14+). The old `max(0.25, ...)` kept flames burning forever.
    // Fix pass (batch 1, shots 5-6; extended to shot 7 in batch 2): the front has barely moved at
    // f405 (frontX ~8.3), so only one flame slot is active and ~0.8 m tall, so it hides behind the
    // villager; from the shot 7 aerial the patch reads tiny for the same reason. Widen the active
    // band and floor the flame height for these three shots only, so the first flame reads as a
    // wall of fire at a glance (Papua shot 5 lesson). Later shots use the normal spread curve.
    const fU = flameU(f), sU = smokeU(f);
    const flameScale = fU;
    const firstFlame = id === 5 || id === 6 || id === 7;
    const bandEnd = firstFlame ? frontX + 7 : frontX;
    const flameH = firstFlame ? Math.max(0.85, 0.5 + 0.8 * uFire) : 0.5 + 0.8 * uFire; // ~2.9 m wall in shots 5-6, grows to ~4.4 m at full spread
    for (const fl of this.flames) {
      const active = fU > 0 && fl.x < bandEnd && fl.x > frontX - 26 && fl.x > FIRE_ORIGIN[0] - 1;
      fl.m.visible = active; fl.back.visible = active;
      if (!active) continue;
      const flick = 0.85 + 0.22 * Math.sin(t * 9 + fl.ph) + 0.08 * Math.sin(t * 23 + fl.ph * 2);
      const fy = 1.53 * flick * flameScale * flameH * (0.92 + 0.08 * Math.sin(fl.ph));
      fl.m.position.set(fl.x, fy, fl.z);
      // width scales WITH flameH too, so the teardrop keeps its tall proportions (the old fixed width squashed it into a flat triangle)
      fl.m.scale.set(Math.max(0.01, flameScale * flameH * (0.9 + 0.15 * Math.sin(t * 7 + fl.ph))), Math.max(0.01, flick * flameScale * flameH), 1);
      fl.m.quaternion.copy(cam.quaternion); fl.m.rotateZ(-0.18 + 0.05 * Math.sin(t * 5 + fl.ph));
      // back layer: larger, darker, offset +z/-x so the wall reads as a volume, not a flat card
      fl.back.position.set(fl.x - 0.7, fy * 1.05, fl.z + 0.9);
      fl.back.scale.set(Math.max(0.01, flameScale * flameH * 1.15), Math.max(0.01, flick * flameScale * flameH * 1.15), 1);
      fl.back.quaternion.copy(cam.quaternion); fl.back.rotateZ(-0.18 + 0.05 * Math.sin(t * 5 + fl.ph));
    }
    // ---- smoke columns rise from the fire line and drift +x ----
    // Batch 3: density follows smokeU — full in fire/smoke, thin wisps in charred (0.35), a last thread
    // in hope (0.15). The old code kept them at 0.85 opacity forever.
    // Fix pass (batch 2, shot 7): the S07 aerial camera sits low (y ~12) looking down, so the tall
    // columns (tops at y 24) rise OUT of the frame and only their faint high parts showed. For shot 7
    // only, the rise is halved (tops ~y 13), so the dense low part of the columns stays in frame as a
    // smoke bank over the wall. Other shots keep the full rise (their cameras are low and the tall
    // columns read as columns, not as out-of-frame tops).
    const riseK = id === 7 ? 0.55 : 1;
    // Shot 20 fix (batch 5): the smoke-phase sky is beige (#b8a88f) and the #9a9aa2 columns
    // at 0.6-0.95 opacity blended into a uniform beige-grey wash with no layering. For shot 20
    // only, the columns are darker (#55555e, reads against the beige sky) and narrower (0.6x,
    // so the bank has vertical structure instead of one merged mass).
    const s20 = id === 20;
    for (const sm of this.smoke) {
      const u = (t * 0.09 + sm.k) % 1;
      const active = sU > 0 && sm.x < frontX + 6;
      sm.m.visible = active;
      if (!active) continue;
      // Polish pass (shots 7/8/9/11): wider + denser + darker + less drift (was 6+u*8, drift u*22,
      // falloff 1-u, base 0.9/0.85) — the S07 still showed only 1-2 faint columns because the drift
      // pushed them +x out of the aerial's frame and the falloff faded them to ghosts by u 0.7.
      // Columns are now 8-18 m wide, drift only 12 m, and fade to 0.3 (not 0) at the top, so the
      // smoke reads as a layered wall over the fire.
      const sz = (8 + u * 10) * (0.6 + 0.4 * sU) * (s20 ? 0.6 : 1); // thinner when the smoke thins
      sm.mat.color.set(s20 ? "#55555e" : "#9a9aa2");
      sm.m.position.set(sm.x + u * 12, 2 + u * 18 * riseK + u * u * 4 * riseK, sm.z + u * 2);
      sm.m.scale.set(sz, sz * 2.4, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = (phase === "smoke" ? 0.95 : 0.9) * sU * (1 - u * 0.7);
    }
    // ---- steam where the hose water hits the embers (shot 13 only) ----
    // Batch 6: the puffs sat at (31.5, 0, 4), 1.4 m east of the actual jet impact
    // (~(30.5, 0.4, 2.8), the screen-left end of the spray card), and at 1-2.2 m wide they
    // read as a faint smudge at 11 m. Now centred on the impact, bigger and brighter.
    for (const st of this.steam) {
      const u = (t * 0.5 + st.k) % 1;
      st.m.visible = f >= HOSE_A && f < HOSE_B; // Konda hose shots 33-34 (was Papua shot 13)
      if (!st.m.visible) continue;
      st.m.position.set(30.5 + u * 1.0, 0.5 + u * 3.0, 3.0 + u * 0.5);
      st.m.scale.set(1.8 + u * 2.2, 2.2 + u * 3.5, 1); st.m.quaternion.copy(cam.quaternion);
      st.mat.opacity = 0.8 * (1 - u);
    }
    // ---- last thin smoke thread over the cooling embers (shots 16-17) ----
    {
      const on = f >= SPROUT_START_F && f < HOPE_B; // Konda: last smoke thread, shots 39-43 (was Papua 16-17)
      this.wisp.visible = on;
      if (on) {
        this.wisp.position.set(35.5, 2.0, 5.5);
        this.wisp.scale.set(1.2, 4, 1); this.wisp.quaternion.copy(cam.quaternion);
        this.wispMat.opacity = (f < HOPE_A ? 0.7 : 0.4) * (0.8 + 0.2 * Math.sin(t * 1.3)); // round 3: 0.7/0.4 (was 0.45/0.25) + wider (1.2, was 0.9) — the round-2 wisp never read against the grey sky
      }
    }
    // ---- embers rise + drift +x; ash drifts +x and settles ----
    // Batch 3: embers COOL with the phase — many + high while the fire burns, few + low + dim in the
    // charred phase (cooling embers, not a fresh fire), a faint handful in hope. The old code kept all
    // 220 embers rising 7 m forever, so shots 14-19 still read as burning.
    const emberOn = uFire > 0;
    this.embers.visible = emberOn;
    // Batch 5 fix (shots 29/38): in the charred phase the ember bed must READ. The old 70 tiny
    // (0.07) dim (0.6) dots spread over 50 m were invisible from any camera (S29 round 1, 3/10).
    // Now: more dots (120), bigger (0.20), brighter (0.85), clustered around the ember focus
    // (35.5, 0, 5.5) with a shorter drift, so they form a visible glowing bed. Fire/hope phases
    // unchanged (220 rising 7 m while burning, 25 faint in hope).
    const emberCount = phase === "charred" ? 120 : phase === "hope" ? 25 : 220;
    const emberH = phase === "charred" ? 1.2 : phase === "hope" ? 0.8 : 7;
    (this.embers.material as THREE.PointsMaterial).opacity = phase === "charred" ? 0.85 : phase === "hope" ? 0.4 : 1;
    (this.embers.material as THREE.PointsMaterial).size = phase === "charred" ? 0.2 : 0.07;
    this.embers.geometry.setDrawRange(0, emberCount);
    if (emberOn) {
      const charred = phase === "charred";
      for (let i = 0; i < 220; i++) {
        const s0 = this.emberSeed[i * 3], s1 = this.emberSeed[i * 3 + 1], s2 = this.emberSeed[i * 3 + 2];
        const life = (t * (0.25 + s0 * 0.3) + s1) % 1;
        const bx0 = FIRE_ORIGIN[0] + s2 * 50 * uFire;
        const bx = charred ? 35.5 + (bx0 - 35.5) * 0.5 : bx0;
        this.emberPos[i * 3] = bx + life * (charred ? 6 : 14);
        this.emberPos[i * 3 + 1] = 0.3 + life * emberH;
        this.emberPos[i * 3 + 2] = FIRE_ORIGIN[2] + (s0 - 0.5) * (charred ? 6 : 10) + Math.sin(t * 2 + i) * 0.4;
      }
      (this.embers.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
    const ashOn = f >= ASH_START_F; // Konda shot 7 aerial (was Papua f360)
    this.ash.visible = ashOn;
    if (ashOn) {
      for (let i = 0; i < 160; i++) {
        const s0 = this.ashSeed[i * 3], s1 = this.ashSeed[i * 3 + 1], s2 = this.ashSeed[i * 3 + 2];
        const life = (t * 0.12 + s1) % 1;
        this.ashPos[i * 3] = 8 + s2 * 55 + life * 20 - 10;
        this.ashPos[i * 3 + 1] = 6 - life * 5.5 + Math.sin(t + i) * 0.3;
        this.ashPos[i * 3 + 2] = FIRE_ORIGIN[2] + (s0 - 0.5) * 16;
      }
      (this.ash.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
    // ---- sprout: grows in from shot 16, full in 17-18, gentle sway ----
    // Batch 3: the sprout is 1.35x (was 1.0) so it reads in the close-ups, and it TURNS to face the
    // camera (its flat leaves would otherwise go edge-on from the S17/S18 cameras).
    // Batch 7 fix: growth 120 -> 60 f (full by the end of shot 39) and full scale 1.35 -> 1.6.
    // Round 1: at the S39 mid-shot frame (f3560) the sprout was still at sproutK 0.16, ~3% of
    // frame height in a ~70% dark ash frame — the "one small sprout" beat barely read.
    const sproutK = f < SPROUT_START_F ? 0 : smooth((f - SPROUT_START_F) / 60);
    this.sprout.visible = sproutK > 0;
    this.sproutGlow.visible = f >= HOPE_A;
    this.beam.visible = f >= HOPE_A && f < HOPE_B; // warm shaft over the sprout, hope shots 41-43
    if (this.sprout.visible) {
      this.sprout.scale.setScalar(Math.max(0.01, sproutK * 1.6));
      this.sprout.rotation.y = Math.atan2(cam.position.x - 34, cam.position.z - 4);
      this.sprout.rotation.z = 0.06 * Math.sin(t * 1.4);
    }
    if (this.sproutGlow.visible) (this.sproutGlow.material as THREE.SpriteMaterial).opacity = 0.2 + 0.08 * Math.sin(t * 1.2);
    if (this.beam.visible) {
      this.beam.quaternion.copy(cam.quaternion); this.beam.rotateZ(0.12);
      (this.beam.material as THREE.MeshBasicMaterial).opacity = 0.55 + 0.1 * Math.sin(t * 1.2); // round 2: 0.55 (was 0.4) — the shaft was invisible against the warm wash in S17
    }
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
    const tint = phase === "fire" || phase === "hope" ? "#ffcf9e" : "#ffffff";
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
