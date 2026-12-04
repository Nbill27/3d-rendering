// The Borobudur diorama as one three.js scene: the temple at (0, 0, -4) (9 terraces
// + 72 perforated stupas + the great stupa on top), the jungle all around, Merapi
// far north-west (-70, 0, -130), the clearing south (z 8..20) where the ground
// action happens. All from code (boxGeometry, cylinders, canvas-painted textures).
// NO GLB props anywhere.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Deterministic seeded layout (seed 20261204). Wind blows +x. Mist drifts in the
// mist-phase shots (fog + translucent planes). Ash falls in shots 2, 11-12. Vines grow
// in shots 14-15 and swallow the temple in shot 16. Two trees fall in shot 19.
// Scaffolding stands on the south face in shots 20-21. The UNESCO plaque stands
// at (2.5, 0, 11.5) in shots 22-27 (BATCH 3 FIX: the old (2.5, 0, 6) sat INSIDE
// terrace 1, hidden behind its south face; the plaque moves south into the
// clearing, and is verified out of frame in the shots 23-27 wides).
// Forest-edge trees frame shot 2 only; the
// procession banner follows the march in shot 9 only.
// NO sea, NO beach, NO ships, NO palace, NO torches, NO market: the portrait cameras
// all look along +-z, so anything at |x| > ~4 m near the clearing is outside every
// frame; only props on or near the z-axis (or far enough away to read at a small
// angle) are built. The temple is the only large structure.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, stoneHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, treeFall19, smooth, clamp01, marchX9 } from "./story";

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

/** a seated Buddha statue from primitives (base at local 0,0,0): plinth + crossed
 *  legs (flattened box) + torso (tapered cylinder) + arms resting in the lap
 *  (tapered cylinders, shoulder to lap) + head (sphere) + ushnisha (small
 *  sphere on top) + halo disc behind the head (S7 only, see update()).
 *  Stone warmer and darker than the wall (#6E5F4E vs #8A8078) so the statue
 *  reads against it. ~1.35 m tall. FIX ROUND 1: the old statue had no arms
 *  and the same stone as the wall, so it read as a mini stupa / chess pawn. */
const mkBuddha = () => {
  const g = new THREE.Group();
  const stoneM = lam("buddhaStone", () => ({ map: stoneHD(), color: "#6E5F4E" }));
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.6), stoneM);
  plinth.position.y = 0.09; plinth.castShadow = true; g.add(plinth);
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.5), stoneM);
  legs.position.y = 0.29; legs.castShadow = true; g.add(legs);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.55, 10), stoneM);
  torso.position.y = 0.67; torso.castShadow = true; g.add(torso);
  // arms: shoulder (x +-0.2, y 0.95) to hands resting at the lap front
  // (x +-0.06, y 0.44, z 0.28, just in front of the crossed legs).
  const arm = (sx: number) => {
    const top = new THREE.Vector3(sx * 0.2, 0.95, 0.03);
    const bot = new THREE.Vector3(sx * 0.06, 0.44, 0.28);
    const dir = bot.clone().sub(top);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, len, 8), stoneM);
    m.position.copy(top).add(bot).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    m.castShadow = true;
    return m;
  };
  g.add(arm(-1)); g.add(arm(1));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), stoneM);
  head.position.y = 1.08; head.scale.set(1, 1.15, 0.95); head.castShadow = true; g.add(head);
  const ush = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), stoneM);
  ush.position.y = 1.3; g.add(ush);
  // halo: a light disc behind the head. No solid niche slab: terrace 1 is only
  // 1.4 m tall and the statue head rises above it, so a 2 m slab would float
  // in front of the set-back terrace 2 face. The halo alone frames the head.
  const haloM = lam("buddhaHalo", () => ({ color: "#A89A88", side: THREE.DoubleSide }));
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), haloM);
  halo.name = "halo";
  halo.position.set(0, 1.1, -0.05);
  halo.visible = false;
  g.add(halo);
  return g;
};

/** a perforated stupa from primitives (base at local 0,0,0): base cylinder +
 *  squashed-sphere bell + small finial cone. ~1.0 m tall. Used for the 72
 *  stupas (merged into one Batch in the constructor) and the great stupa
 *  (scaled up). */
const stupaGeos = (r: number, h: number): [THREE.BufferGeometry, THREE.Matrix4][] => {
  const base = new THREE.CylinderGeometry(r * 0.9, r, h * 0.22, 10);
  const bell = new THREE.SphereGeometry(r * 0.85, 12, 8);
  const fin = new THREE.ConeGeometry(r * 0.28, h * 0.3, 8);
  return [
    [base, new THREE.Matrix4().makeTranslation(0, h * 0.11, 0)],
    [bell, new THREE.Matrix4().compose(V(0, h * 0.55, 0), new THREE.Quaternion(), V(1, 0.85, 1))],
    [fin, new THREE.Matrix4().makeTranslation(0, h * 0.9, 0)],
  ];
};

/** a tree that falls sideways (shot 19): trunk + canopy in a group whose origin
 *  is the base, so update() can rotate it around the base. rotation.z = dir *
 *  fall * 1.36, and a +z rotation moves the top toward -x, so dir = +1 falls
 *  west, -1 falls east. [FIX ROUND 4: this comment was INVERTED before
 *  (said -1 west, +1 east) and the loop below used [[-1.9, -1], [1.9, 1]],
 *  so both trees fell INWARD and their canopies merged over workers 2/3.
 *  Trees now stand at z 11 (behind the workers at z 12-12.5) so the standing
 *  canopy can never cover a worker head.] */
const mkFellTree = (dir: number) => {
  const b = new Batch();
  addVeg(b, "tall", 0, 0, 0, 4, SEED + 4242, 0);
  const g = new THREE.Group();
  b.build(g);
  g.userData = { dir };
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
  private fog = new THREE.Fog("#b8c4b8", 12, 120);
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
  // ---- the temple: 9 terraces + 72 stupas + great stupa (fixed, all shots) ----
  private buddhas: THREE.Group[] = [];
  private buddhaHalos: THREE.Mesh[] = [];
  // ---- shot-only props: stone blocks + ramp (shots 4-5),
  //   vines (shots 14-16), felling trees (shot 19), scaffolding (shots 20-21),
  //   plaque (shots 22-27), forest-edge trees + bushes (shot 2 only),
  //   procession banner (shot 9 only) ----
  private blocks: THREE.Group;
  private vines: THREE.Group; private vineList: { mesh: THREE.Mesh; t: number; delay: number }[] = [];
  private fellTrees: THREE.Group[] = [];
  private scaffold: THREE.Group; private plaque: THREE.Group;
  private forestEdge: THREE.Group; private banner: THREE.Group;
  private templeStoneM: THREE.MeshLambertMaterial;
  // ---- Merapi + smoke, mist planes, ash particles ----
  private smoke: THREE.Mesh[] = [];
  private mistPlanes: THREE.Mesh[] = [];
  private mistBase: { x: number; y: number; z: number; ph: number }[] = [];
  private ash: THREE.InstancedMesh;
  private ashBase: { x: number; y: number; z: number; ph: number }[] = [];
  private ashBaseMerapi: { x: number; y: number; z: number; ph: number }[] = [];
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
    const discTex = () => ctex("sunDiscBor", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloBor", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(5.0, 4.6, 3.6), fog: false, depthWrite: false }));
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
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      mist: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.mist.cloud)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      dust: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dust.cloud)),
      ash: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.ash.cloud)),
    };
    for (let i = 0; i < 24; i++) {
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: jungle floor everywhere + a worn dirt clearing south of the temple ----
    const b = new Batch();
    M.grass = lam("grassBor", () => ({ map: grassHD(), color: "#4A5A3A" }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // the clearing: damp jungle earth #6A5238 with speckles + moss flecks, x -14..14,
    // z 8..20, y 0.02. FIX ROUND 1 (identitas Borobudur, wowo 2026-12-05): the old
    // bright orange sand #8A6A4A read as the same beach/dirt as other videos
    // (Keumalahayati sand, Ratu Shima ground). Borobudur's clearing is damp
    // jungle floor: darker, cooler, moss-flecked, the temple rising out of the
    // forest floor, not a beach.
    const dirtTex = ctex("dirtBor", 512, 512, (g, r) => {
      g.fillStyle = "#6A5238"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = ["#5A4A2E", "#7A6242", "#4A3A24", "#5A6A3A", "#6A5A3A"][Math.floor(r() * 5)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
      }
    });
    dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.repeat.set(4, 2);
    const dirtM = new THREE.MeshLambertMaterial({ map: dirtTex });
    b.add(quadUp(-14, 14, 8, 20, 1, 1, 0.02), dirtM);
    b.build(R);

    // ---- THE TEMPLE: 6 square terraces + 3 circular terraces + great stupa ----
    // Andesite grey-brown (stoneHD). Square terraces centred (0, -4): sizes
    // 24/21/18/15/12/9 m, 1.4 m each (total 8.4 m). Circular terraces radii
    // 4.4/3.6/2.8 m, 1.1 m each (total 3.3 m). Great stupa on top (~15 m total).
    const stoneM = lam("templeStone", () => ({ map: stoneHD(), color: "#8A8078" }));
    this.templeStoneM = stoneM; // FIX ROUND 2: S12 greys the stone (ash dusting)
    const reliefM = lam("reliefStone", () => ({ map: stoneHD("stoneDarkBor"), color: "#4A4038" }));
    const panelM = lam("reliefPanel", () => ({ map: stoneHD("stoneDarkBor"), color: "#7A6A58" }));
    const tb = new Batch();
    const sqSizes = [24, 21, 18, 15, 12, 9];
    for (let i = 0; i < 6; i++) {
      const s = sqSizes[i], y0 = i * 1.4;
      tb.add(boxGeo(V(-s / 2, y0, -4 - s / 2), V(s / 2, y0 + 1.4, -4 + s / 2), 0), stoneM);
      // relief band on the south face of each terrace: a darker, thinner band
      // with the carved panels, 0.05 m proud of the face.
      tb.add(boxGeo(V(-s / 2 + 0.6, y0 + 0.25, -4 + s / 2), V(s / 2 - 0.6, y0 + 1.15, -4 + s / 2 + 0.06), 0), reliefM);
      // vertical panel divisions on the band (thin darker strips every 1.5 m)
      for (let x = -s / 2 + 2; x < s / 2 - 1; x += 1.5) {
        tb.add(boxGeo(V(x, y0 + 0.25, -4 + s / 2 + 0.06), V(x + 0.08, y0 + 1.15, -4 + s / 2 + 0.1), 0), reliefM);
        // FIX ROUND 1: carved panel (lighter stone, 0.04 m proud of the band)
        // + dark roundel medallion at its centre, so the relief READS in the
        // S4/S6 close-ups instead of a flat grey band. Panels start 0.15 m
        // after each division strip so they never overlap it.
        tb.add(boxGeo(V(x + 0.15, y0 + 0.3, -4 + s / 2 + 0.06), V(x + 1.35, y0 + 1.0, -4 + s / 2 + 0.1), 0), panelM);
        tb.add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 12).rotateX(Math.PI / 2), reliefM,
          new THREE.Matrix4().makeTranslation(x + 0.75, y0 + 0.65, -4 + s / 2 + 0.12));
      }
    }
    // circular terraces: cylinders stacked at y 8.4 / 9.5 / 10.6
    const circR = [4.4, 3.6, 2.8];
    for (let i = 0; i < 3; i++) {
      const cyl = new THREE.CylinderGeometry(circR[i], circR[i], 1.1, 32);
      tb.add(cyl, stoneM, new THREE.Matrix4().makeTranslation(0, 8.4 + i * 1.1 + 0.55, -4));
    }
    // 72 perforated stupas in rings 32/24/16 on the 3 circular terraces.
    // Ring tops: y 9.5 / 10.6 / 11.7; ring radii 3.8 / 3.0 / 2.2; stupa ~1.0 m tall.
    const stupaM = lam("stupaStone", () => ({ map: stoneHD(), color: "#948A7E" }));
    const rings: [number, number, number][] = [[32, 3.8, 9.5], [24, 3.0, 10.6], [16, 2.2, 11.7]];
    for (const [n, rr, yy] of rings) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.1;
        const px = Math.cos(a) * rr, pz = -4 + Math.sin(a) * rr;
        for (const [geo, m] of stupaGeos(0.38, 1.0)) {
          const mm = new THREE.Matrix4().makeTranslation(px, yy, pz).multiply(m);
          tb.add(geo, stupaM, mm);
        }
      }
    }
    // the great stupa on top: base cylinder + bell (squashed sphere r 1.7) +
    // finial cone, y 11.7-14.9.
    tb.add(new THREE.CylinderGeometry(1.9, 2.1, 0.5, 20), stoneM,
      new THREE.Matrix4().makeTranslation(0, 11.95, -4));
    tb.add(new THREE.SphereGeometry(1.7, 20, 14), stoneM,
      new THREE.Matrix4().compose(V(0, 13.4, -4), new THREE.Quaternion(), V(1, 0.9, 1)));
    tb.add(new THREE.ConeGeometry(0.35, 1.4, 10), stoneM,
      new THREE.Matrix4().makeTranslation(0, 15.2, -4));
    tb.build(R);

    // ---- 6 seated Buddha statues in niches on the south face of terrace 1 ----
    // (x -2.0..2.0, z 8.2, base y 0.3, ~1.55 m tall after the 1.15 scale: the
    // real niche Buddhas are ~1.5 m. FIX ROUND 1: scaled up from 1.35 m so the
    // nearest statue reads ~26% tall in the diagonal S7 camera.) World props,
    // NOT cast. Halos are collected here so update() can show them in shot 7 only.
    for (let i = 0; i < 6; i++) {
      const s = mkBuddha();
      s.scale.setScalar(1.15);
      s.position.set(-2.0 + i * 0.8, 0.3, 8.2);
      R.add(s); this.buddhas.push(s);
      this.buddhaHalos.push(s.getObjectByName("halo") as THREE.Mesh);
    }

    // ---- Merapi: a cone far north-west + drifting smoke spheres ----
    const merapiM = lam("merapiRock", () => ({ color: "#5A4A42", emissive: "#1E1410" }));
    const cone = new THREE.Mesh(new THREE.ConeGeometry(30, 35, 24), merapiM);
    cone.position.set(-70, 17.5, -130); cone.castShadow = false;
    R.add(cone);
    const smokeM = new THREE.MeshBasicMaterial({ color: "#C8C8C0", transparent: true, opacity: 0.5, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const sm = new THREE.Mesh(new THREE.SphereGeometry(4 + i * 1.5, 12, 8), smokeM.clone());
      sm.position.set(-70 + (i - 1.5) * 4, 36 + i * 3, -130);
      sm.layers.set(NOINK);
      R.add(sm); this.smoke.push(sm);
    }

    // ---- mist planes: translucent white planes at y 1-3, drifting +x, visible
    // only in mist-phase shots (update sets visibility). ----
    const mistM = new THREE.MeshBasicMaterial({ color: "#E8ECE4", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
    const mistSpots: [number, number, number][] = [[0, 1.2, 6], [-6, 2.2, 0], [6, 1.6, 12], [0, 2.8, -8], [-3, 1.0, 16]];
    for (let i = 0; i < mistSpots.length; i++) {
      const [mx, my, mz] = mistSpots[i];
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(42, 6), mistM.clone());
      mp.position.set(mx, my, mz);
      mp.layers.set(NOINK);
      R.add(mp); this.mistPlanes.push(mp); this.mistBase.push({ x: mx, y: my, z: mz, ph: i * 1.7 });
    }

    // ---- ash particles: 160 larger, brighter grey boxes falling, visible
    // only in shots 2, 11-12 (update animates them). Two volumes: the temple
    // volume (shots 2/12) and the Merapi-front volume (shot 11, where the
    // temple volume is behind the west camera).
    // FIX ROUND 2: the old 60 boxes were 0.07 m (about 5 px at 15 m, low
    // contrast against the cream wall) and drifted +t*0.3 east, so by f1133
    // they had drifted +11.3 m out of frame. New: 0.28 m, brighter #CFC9BC,
    // 160 particles, oscillation instead of drift, shot-dependent volume.
    // FIX ROUND 3: material was MeshLambertMaterial, which rendered the
    // flakes NEAR-BLACK in S11/S12: the low camera (y ~2.5-3) sees the
    // cubes' BOTTOM faces (normal -y, no sun) + sun-averted sides, so only
    // the +x faces read tan. MeshBasicMaterial renders flat light grey
    // from every angle (like the smoke, which is Basic). Fog still applies.
    const ashGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    const ashM = new THREE.MeshBasicMaterial({ color: "#CFC9BC" });
    const N_A = 160;
    this.ash = new THREE.InstancedMesh(ashGeo, ashM, N_A);
    const ar = rng(SEED + 77);
    for (let i = 0; i < N_A; i++) {
      this.ashBase.push({ x: -14 + ar() * 28, y: 2 + ar() * 8, z: -6 + ar() * 20, ph: ar() * 6.28 });
      this.ashBaseMerapi.push({ x: -60 + ar() * 30, y: 2 + ar() * 8, z: -100 + ar() * 60, ph: ar() * 6.28 });
    }
    this.ash.frustumCulled = false; this.ash.layers.set(NOINK); R.add(this.ash);

    // ---- stone blocks + ramp (shots 4-5 only) ----
    {
      const blocks = new THREE.Group();
      const blockM = lam("blockStone", () => ({ map: stoneHD(), color: "#7A7068" }));
      const woodM = lam("rampWood", () => ({ color: "#6A4A2A", emissive: "#241608" }));
      for (const [bx, bz] of [[-4, 10], [4, 10.5]] as const) {
        for (let i = 0; i < 5; i++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), blockM);
          bl.position.set(bx + (i % 2) * 0.7 - 0.35, 0.3 + Math.floor(i / 2) * 0.6, bz + Math.floor(i / 3) * 0.7);
          bl.rotation.y = (i * 0.4) % 0.9; bl.castShadow = true;
          blocks.add(bl);
        }
      }
      // the ramp: an inclined plank from the ground (z 12) up to terrace 1 (z 8, y 1.4)
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 4.6), woodM);
      ramp.position.set(-3, 0.75, 10); ramp.rotation.x = 0.32; ramp.castShadow = true;
      blocks.add(ramp);
      blocks.visible = false;
      R.add(blocks); this.blocks = blocks;
    }
    // ---- vines (shots 14-16 only): CASCADING vines with leaf clusters,
    // following the stepped south face (vertical stem down each terrace face
    // + short horizontal connector across each tread). Growth is PER VINE
    // (delay by anchor terrace, 40 f to grow), controlled per part by a
    // visibility threshold in update(), NOT by scaling the group.
    // FIX ROUND 2: the old vines were bare 0.06 m cylinders with ONE shared
    // vineGrow(f) (0.12 at f1322, so S14 showed 0.2 m stubs), no leaves, and
    // upper-terrace vines hung at z = face + 0.15, which is BEHIND the face
    // of the terrace below (faces step back 1.5 m per terrace), so their
    // lower half was buried inside the terrace below. The projection assumed
    // full length, so its "hanging to y ~95%" was false.
    {
      const vines = new THREE.Group();
      const vineM = lam("vineGreen", () => ({ color: "#3A6A2A", emissive: "#142A10" }));
      const leafM = lam("vineLeaf", () => ({ color: "#5A8A3A", emissive: "#1E3A12" }));
      const stemGeo = new THREE.CylinderGeometry(0.07, 0.05, 1, 6);
      const leafGeo = new THREE.SphereGeometry(0.18, 8, 6);
      leafGeo.scale(1, 0.55, 1);
      // terrace table: [top y, south face z] for terraces 1-4.
      const TERR: [number, number][] = [[1.4, 8], [2.8, 6.5], [4.2, 5], [5.6, 3.5]];
      // [anchor x, anchor terrace (1-4), delay in frames after f1289]
      const vineDefs: [number, number, number][] = [
        // terrace 1 (delay 0): the S14 subjects are 0.2 / 0.5
        [-5, 1, 0], [-3, 1, 0], [-1.2, 1, 0], [0.2, 1, 0], [0.5, 1, 0], [1.5, 1, 0], [2.8, 1, 0], [4.5, 1, 0],
        // terrace 2 (delay 30)
        [-4.5, 2, 30], [-2.8, 2, 30], [-1, 2, 30], [1.2, 2, 30], [2.6, 2, 30], [4, 2, 30],
        // terrace 3 (delay 60)
        [-5, 3, 60], [-3.2, 3, 60], [-0.6, 3, 60], [1.8, 3, 60], [3, 3, 60], [4.8, 3, 60],
        // terrace 4 (delay 90)
        [-3.5, 4, 90], [-2, 4, 90], [0, 4, 90], [2.2, 4, 90], [3.8, 4, 90],
      ];
      const vr = rng(SEED + 99);
      for (const [vx, ti, delay] of vineDefs) {
        const [topY, faceZ] = TERR[ti - 1];
        // waypoints: down the anchor face, across each tread, down the next
        // face, ... to the ground at terrace 1's face (z 8.15).
        type WP = [number, number, number];
        const wps: WP[] = [[vx, topY, faceZ + 0.15]];
        for (let k = ti; k >= 1; k--) {
          const [ty, fz] = TERR[k - 1];
          wps.push([vx, ty - 1.4, fz + 0.15]);
          if (k > 1) wps.push([vx, ty - 1.4, TERR[k - 2][1] + 0.15]);
        }
        // total path length, then each segment + leaf gets a t (0 = anchor, 1 = ground)
        let total = 0;
        for (let i = 1; i < wps.length; i++) total += Math.abs(wps[i][1] - wps[i - 1][1]) + Math.abs(wps[i][2] - wps[i - 1][2]);
        let walked = 0;
        for (let i = 1; i < wps.length; i++) {
          const [x0, y0, z0] = wps[i - 1], [x1, y1, z1] = wps[i];
          const len = Math.abs(y1 - y0) + Math.abs(z1 - z0);
          const mid: WP = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
          const horiz = Math.abs(z1 - z0) > 0;
          const stem = new THREE.Mesh(stemGeo, vineM);
          stem.scale.set(1, len, 1);
          if (horiz) stem.rotation.x = Math.PI / 2;
          stem.position.set(mid[0], mid[1], mid[2]);
          stem.castShadow = false;
          vines.add(stem);
          this.vineList.push({ mesh: stem, t: (walked + len / 2) / total, delay });
          // leaves: 2 on each vertical segment (alternating sides), 1 on each connector
          const nLeaf = horiz ? 1 : 2;
          for (let j = 0; j < nLeaf; j++) {
            const leaf = new THREE.Mesh(leafGeo, leafM);
            const frac = horiz ? 0.5 : 0.25 + j * 0.5;
            const lx = x0 + (x1 - x0) * frac + (j % 2 === 0 ? 0.15 : -0.15);
            const ly = y0 + (y1 - y0) * frac;
            const lz = z0 + (z1 - z0) * frac + 0.12;
            leaf.position.set(lx, ly, lz);
            leaf.rotation.set((vr() - 0.5) * 0.6, vr() * Math.PI, (vr() - 0.5) * 0.6);
            const ls = 0.8 + vr() * 0.5;
            leaf.scale.set(ls, ls, ls);
            leaf.castShadow = false;
            vines.add(leaf);
            this.vineList.push({ mesh: leaf, t: (walked + len * frac) / total, delay });
          }
          walked += len;
        }
      }
      vines.visible = false;
      R.add(vines); this.vines = vines;
    }
    // ---- the two felling trees (shot 19 only) ----
    // [FIX ROUND 4: dirs swapped so the canopies fall OUTWARD, away from the
    //  workers; trees moved to z 11 (was 12) so the standing canopy sits
    //  behind the workers' cards (z 12-12.5) and cannot cover any head.]
    for (const [tx, dir] of [[-1.9, 1], [1.9, -1]] as const) {
      const t = mkFellTree(dir);
      t.position.set(tx, 0, 11);
      t.visible = false;
      R.add(t); this.fellTrees.push(t);
    }
    // ---- bamboo scaffolding (shots 20-21 only): poles + a platform at y 2.8 ----
    {
      const sc = new THREE.Group();
      const bambooM = lam("bambooPole", () => ({ color: "#8A7A3A", emissive: "#2A2410" }));
      const plankM = lam("scaffoldPlank", () => ({ color: "#6A4A2A", emissive: "#241608" }));
      for (const px of [-2, -1, 0, 1, 2]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6), bambooM);
        pole.position.set(px, 2.6, 9.3); pole.castShadow = true;
        sc.add(pole);
      }
      for (const py of [1.2, 2.8, 4.4]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.4, 6), bambooM);
        rail.rotation.z = Math.PI / 2; rail.position.set(0, py, 9.3);
        sc.add(rail);
      }
      // the platform: planks 3 m x 1 m, TOP at y 2.8 (the restorers stand at y 2.8)
      const platform = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 1), plankM);
      platform.position.set(0, 2.75, 9); platform.castShadow = true; platform.receiveShadow = true;
      sc.add(platform);
      sc.visible = false;
      R.add(sc); this.scaffold = sc;
    }
    // ---- the UNESCO plaque (shots 22-27): a standing slab + a gold plate ----
    // BATCH 3 FIX: the old position (2.5, 0, 6) sat INSIDE terrace 1 (solid
    // block x -12..12, y 0-1.4, z -16..8), so only 0.2 m of the slab poked
    // above the terrace and the flanking characters' legs were buried. The
    // plaque stands in the clearing south of the terrace face (z 11.5, the
    // characters at z 12); it is verified out of frame in the shots 23-27
    // wides, so the S27 loop-back framing stays identical to S1.
    {
      const pl = new THREE.Group();
      const stoneM2 = lam("plaqueStone", () => ({ map: stoneHD(), color: "#9A958A" }));
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 0.15), stoneM2);
      slab.position.y = 0.8; slab.castShadow = true; pl.add(slab);
      const goldM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.03), goldM);
      plate.position.set(0, 1.0, 0.09); pl.add(plate);
      pl.position.set(2.5, 0, 11.5);
      pl.visible = false;
      R.add(pl); this.plaque = pl;
    }

    // ---- jungle: bands north + sides, never in the temple footprint, never in
    // the clearing, never in the procession corridor (x -7..7, z 9..17: the
    // tracking camera sweeps there in shots 9-10), never in the close-up
    // corridor (x -2..2, z 9..14: the carve/relief/debate cameras sit there).
    // Skipped trees still consume their rng calls, so every other tree keeps
    // its seeded position. ----
    const clearTree = (x: number, z: number) =>
      (x > -14 && x < 14 && z > -18 && z < 22) || (x > -7 && x < 7 && z > 9 && z < 17);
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
    // thicken the tree band right behind the temple (z 32..50) so the horizon
    // behind the temple is not a flat empty band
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
      const z = br() < 0.5 ? -2 + br() * 12 : 30 + br() * 22;
      const bh = 0.9 + br() * 0.8;
      if (!clearTree(x, z)) {
        const bush = mkTree("bush", bh, SEED + 500 + i);
        bush.position.set(x, 0, z);
        R.add(bush);
      }
    }

    // ---- forest-edge trees + bushes for shot 2 ONLY (FIX ROUND 1) ----
    // The central clearing is tree-free by design (clearTree above), so a
    // forest shot needs its own foreground trees: 2 tall trees at (+-3.6, 0,
    // 12) + 2 bushes at (+-2.8, 0, 14), framing the pulled-back S2 camera.
    // They sit INSIDE the procession corridor (x -7..7, z 9..17), so they
    // MUST stay hidden in every other shot: in S9/S10 the tracking camera
    // sweeps across them (the west tree would cross the minister), and the
    // S7 diagonal camera sits 1.3 m from the west tree. update() toggles.
    {
      const fe = new THREE.Group();
      for (const sx of [-1, 1]) {
        const t = mkTree("tall", 7, SEED + 2100 + (sx > 0 ? 1 : 0));
        t.position.set(sx * 3.6, 0, 12); t.rotation.y = sx * 0.7;
        fe.add(t);
        const bush = mkTree("bush", 0.9, SEED + 2200 + (sx > 0 ? 1 : 0));
        bush.position.set(sx * 2.8, 0, 14);
        fe.add(bush);
      }
      fe.visible = false;
      R.add(fe); this.forestEdge = fe;
    }

    // ---- procession banner for shot 9 ONLY (FIX ROUND 1) ----
    // A red gonfalon on a 2.2 m pole, carried by the guard. update() moves it
    // with the march (marchX9(f) - 2.05, z 10.5: 0.5 m south of the guard so
    // the pole does not pierce his sprite, 0.15 m behind him). The cloth
    // hangs from the crossbar and reads above the guard's head, filling the
    // empty upper-left of the S9 frame.
    {
      const bn = new THREE.Group();
      const poleM = lam("bannerPoleBor", () => ({ color: "#6E4B33" }));
      const goldM = lam("bannerGoldBor", () => ({ color: "#C9A24E" }));
      const clothM = lam("bannerClothBor", () => ({ color: "#B4524B", side: THREE.DoubleSide }));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 2.2, 10), poleM);
      pole.position.y = 1.1; pole.castShadow = true; bn.add(pole);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), goldM);
      fin.position.y = 2.26; bn.add(fin);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), poleM);
      bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.02, 0.06); bn.add(bar);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.4), clothM);
      cloth.position.set(0, 1.82, 0.06); cloth.castShadow = true; bn.add(cloth);
      bn.visible = false;
      R.add(bn); this.banner = bn;
    }

    // ---- grass tufts (instanced, sway in update) ----
    // No blade in the temple footprint, in the close-up cameras' near field
    // (a 0.55 m blade 1-2 m from the lens reads as a giant cone), or on the
    // procession line (x -7..7, z 9..11: Mpu Sindok walks there).
    const clearPath = (x: number, z: number): [number, number] => {
      if (x > -14 && x < 14 && z > -18 && z < 22) z = 22.5;
      if (x > -2 && x < 2 && z > 9 && z < 14) z = 14.5;
      if (x > -7 && x < 7 && z > 9 && z < 11) z = 8.5;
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
        x = -20 + gr() * 30; z = -2 + gr() * 3; // north-edge band
      } else {
        x = -15 + gr() * 30; z = -12 + gr() * 10; // temple-side band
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
    const birdM = lam("birdBor", () => ({ color: "#4A3428", emissive: "#241608", side: THREE.DoubleSide }));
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
    // ---- sky, fog, sun disc / halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    const discCol = phase === "dusk" ? new THREE.Color(6.0, 4.4, 2.4) : phase === "day" ? new THREE.Color(5.0, 4.6, 3.6) : phase === "dust" ? new THREE.Color(5.0, 4.2, 2.8) : new THREE.Color(3.2, 3.3, 3.1);
    (this.sunDisc.material as THREE.SpriteMaterial).color.copy(discCol);
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
    const discDeg = phase === "dusk" ? 1.7 : phase === "day" ? 1.1 : 1.4;
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
    this.sunHalo.position.copy(this.sunDisc.position);
    const haloDeg = phase === "dusk" ? 24 : phase === "day" ? 12 : 18;
    this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(haloDeg)));
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(phase === "dusk" ? 1.3 : 1.0);
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      const base = this.cloudBase[i];
      m.position.set(base.x + t * 1.5, base.y, base.z);
      if (m.position.x > 750) m.position.x -= 1500;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[phase][i % 4];
      mat.color.setScalar(phase === "mist" ? 0.85 : 0.95);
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
    // ---- mist planes, visible only in mist-phase shots ----
    // FIX ROUND 2: the old planes drifted +x (x = base + t*0.8), so by S16
    // (t ~49) they had drifted ~39 m east out of frame, and two base spots
    // sat INSIDE the solid temple and were hidden. For shots 14-16 the
    // planes use open-air spots SOUTH of the temple (z 9-13, in front of
    // terrace 1's face at z 8) + oscillation (never drift). Per shot: S14
    // keeps the mist HIGH (a band above the close-up frame, clear of the
    // vines at y 0-1.4); S15 drapes it over the terraces; S16 covers the
    // facade. FIX ROUND 3: the old boosts (S15 x1.5, S16 x2.2) bleached
    // the frame (S15 washed pale, S16 whiteout) because 5 stacked planes
    // compound opacity; new boost is 0.8 for both + only 3 planes (see
    // below), so the mist is a light veil and the vines carry the
    // overgrown read.
    const mistOn = phase === "mist";
    const mistSwallow = id === 14 || id === 15 || id === 16;
    const mistSpots: [number, number, number][] = id === 14
      ? [[0, 5.5, 10], [-7, 6.0, 12], [7, 5.0, 9], [-3, 6.5, 11], [3, 5.5, 13]]
      : id === 15
        ? [[0, 2.5, 10], [-7, 3.5, 12], [7, 2.0, 9], [-3, 4.5, 11], [3, 3.5, 13]]
        : [[0, 1.5, 13], [-7, 2.5, 11], [7, 2.0, 12], [-3, 4.5, 10], [3, 5.5, 9]];
    // FIX ROUND 3: boost 2.2 (S16) / 1.5 (S15) OVERSHOT: 5 planes of 42x6 m
    // stacked in the sightline compound opacity (1-(1-0.14)^5 = 0.54 at
    // 1.0x, ~0.78 at 2.2x) + mist-phase fog = S15 washed pale, S16 total
    // whiteout. New: boost 0.8 for BOTH S15/S16 + only the first 3 planes
    // (x 0/-7/+7, see below) = cumulative veil ~0.26: mist softens without
    // bleaching; the VINES carry the overgrown read, not the mist. S14
    // UNCHANGED (1.0x, 5 planes, high band above the frame; passed 8.0).
    // Rule: when unsure between two boosts, pick the LOWER one.
    const mistBoost = id === 15 || id === 16 ? 0.8 : 1.0;
    // FIX ROUND 3: S15/S16 use only the first 3 mist planes so the stack
    // is 3 deep, not 5. S14 + all other mist shots keep all 5 planes.
    const mistPlaneN = id === 15 || id === 16 ? 3 : this.mistPlanes.length;
    for (let i = 0; i < this.mistPlanes.length; i++) {
      const mp = this.mistPlanes[i], base = this.mistBase[i];
      mp.visible = mistOn && i < mistPlaneN;
      if (mistSwallow) {
        const [sx, sy, sz] = mistSpots[i % mistSpots.length];
        const x = sx + Math.sin(t * 0.15 + base.ph) * 6;
        mp.position.set(x, sy + Math.sin(t * 0.4 + base.ph) * 0.3, sz);
        (mp.material as THREE.MeshBasicMaterial).opacity = (0.12 + 0.04 * Math.sin(t * 0.5 + base.ph)) * mistBoost;
      } else {
        const x = base.x + t * 0.8 + Math.sin(t * 0.3 + base.ph) * 2;
        mp.position.set(x, base.y + Math.sin(t * 0.4 + base.ph) * 0.3, base.z);
        (mp.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.04 * Math.sin(t * 0.5 + base.ph);
      }
    }
    // ---- Merapi smoke drifts +x and pulses; stronger in shots 11-12 ----
    for (let i = 0; i < this.smoke.length; i++) {
      const sm = this.smoke[i];
      const strong = id === 11 || id === 12 ? 1 : 0.4;
      sm.position.x = -70 + (i - 1.5) * 4 + t * 0.5 * strong;
      sm.position.y = 36 + i * 3 + Math.sin(t * 0.5 + i * 1.3) * 0.8;
      (sm.material as THREE.MeshBasicMaterial).opacity = (0.35 + 0.15 * Math.sin(t * 0.7 + i)) * strong;
    }
    // ---- ash falls in shots 2, 11-12 only (FIX ROUND 1: ash also in S2) ----
    // FIX ROUND 2: shot-dependent volume (Merapi-front for S11, temple for
    // S2/S12), oscillation instead of cumulative drift, bigger scale in S11
    // (the flakes are ~150 m away there, so they need to be ~1 m to read).
    this.ash.visible = id === 2 || id === 11 || id === 12;
    if (this.ash.visible) {
      const bases = id === 11 ? this.ashBaseMerapi : this.ashBase;
      const fallH = id === 11 ? 25 : 12;
      const ashScale = id === 11 ? 3.5 : 1;
      for (let i = 0; i < bases.length; i++) {
        const a = bases[i];
        const y = fallH - ((t * 0.6 + a.ph) % fallH);
        const x = a.x + Math.sin(t * 0.5 + a.ph) * 1.5;
        this.q.identity();
        this.m4.compose(this.v.set(x, Math.max(0.1, y), a.z), this.q, this.sc.set(ashScale, ashScale, ashScale));
        this.ash.setMatrixAt(i, this.m4);
      }
      this.ash.instanceMatrix.needsUpdate = true;
    }
    // FIX ROUND 2: S12 greys the temple stone (ash dusting on the terraces),
    // so the mood reads clearly different from the clean S3 reveal.
    this.templeStoneM.color.set(id === 12 ? "#7A756E" : "#8A8078");
    // ---- shot-only props ----
    // FIX ROUND 1: the Buddha row hides in the relief/vine close-ups (S4/S6/
    // S14/S15), where the bigger statues would loom behind the carvers or
    // block the vines; halos show in S7 only (the statue close-up).
    const buddhaOn = !(id === 4 || id === 6 || id === 14 || id === 15);
    for (const b of this.buddhas) b.visible = buddhaOn;
    for (const h of this.buddhaHalos) h.visible = id === 7;
    // FIX ROUND 1: forest-edge trees + bushes only in shot 2 (they sit in the
    // procession corridor); the procession banner only in shot 9, tracking
    // the march.
    this.forestEdge.visible = id === 2;
    this.banner.visible = id === 9;
    if (this.banner.visible) this.banner.position.set(marchX9(f) - 2.05, 0, 10.5);
    this.blocks.visible = id === 4 || id === 5;
    this.vines.visible = id === 14 || id === 15 || id === 16;
    if (this.vines.visible) {
      // per-vine growth: each vine grows over 40 f after its delay, and each
      // part appears when the growth reaches its path position t (0 = anchor,
      // 1 = ground). At the S14 still (f1322) terrace-1 vines are ~92% grown
      // (hanging to y ~95%); at S15 terrace 1-3 are full and terrace 4 is
      // half; at S16 all are full.
      for (const p of this.vineList) {
        const g = smooth(clamp01((f - 1289 - p.delay) / 40));
        p.mesh.visible = g >= p.t;
      }
    }
    for (let i = 0; i < this.fellTrees.length; i++) {
      const ft = this.fellTrees[i];
      ft.visible = id === 19;
      if (ft.visible) {
        const dir = (ft.userData as { dir: number }).dir;
        ft.rotation.z = dir * treeFall19(f) * 1.36; // up to ~78 deg sideways
      }
    }
    this.scaffold.visible = id === 20 || id === 21;
    this.plaque.visible = id >= 22;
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
    const tint = phase === "dusk" ? "#ffcf9e" : phase === "mist" ? "#d8e0d0" : "#ffe8c0";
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
