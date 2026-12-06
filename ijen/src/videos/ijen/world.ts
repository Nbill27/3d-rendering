// The Kawah Ijen diorama as one three.js scene: a night volcanic crater
// (dark rock floor, turquoise acid lake, blue fire field with ceramic pipes
// + yellow sulfur slabs, crater rim ring, dead trees, stars + moon).
// All from code (boxGeometry, cones, cylinders, canvas-painted textures).
// NO GLB props anywhere. update(id, f, camera) poses everything for shot
// `id` at frame f (pure function of id + f). Deterministic seeded layout
// (seed 20261206). Wind blows +x. Sulfur smoke drifts in the night-phase
// shots (translucent planes, oscillation only, never drift). The blue fire
// is VISIBLE ONLY in night shots (S1-S6, S10-S11): in daylight the flames
// are invisible (facts.md), so dawn shots (S7-S9, S12) hide the flames and
// show the turquoise lake instead. The second small fire cluster ("Dallol")
// shows ONLY in shot 6. Shot-only props: sulfur slabs (S10), miner baskets
// on the ground (S12). NO lava anywhere, ever: the blue fire is gas, not lava.
// Fixed landmarks (STORYBOARD.md): fire field centre (-7, 0, 4), lake disc
// centre (0, 0, -16) r 15 m, crater rim ring radius 42-55 m, Paltuding path
// south z 8..42, miner work spot (-6, 0, 6.5), rim end-card spot z 34.
import * as THREE from "three";
import { Batch, V, lam } from "./build";
import { ctex, cloudHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

/** one blue flame tongue as its own group (base at local 0,0,0, height h):
 *  3 stacked additive cones (outer blue, mid electric blue, core near-white
 *  blue with colour values above 1 so the bloom pass catches it) + a soft
 *  additive glow sprite at the base. The group origin is the flame BASE. */
const mkFlame = (h: number, seed: number) => {
  const g = new THREE.Group();
  const r = rng(seed);
  const mkCone = (rr: number, hh: number, col: THREE.Color, op: number) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(rr, hh, 10),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.position.y = hh / 2;
    m.layers.set(NOINK);
    return m;
  };
  const outer = mkCone(0.42 * (h / 5) + 0.12, h, new THREE.Color(0.15, 0.35, 1.8), 0.5);
  const mid = mkCone(0.26 * (h / 5) + 0.08, h * 0.72, new THREE.Color(0.3, 0.7, 2.6), 0.7);
  const core = mkCone(0.12 * (h / 5) + 0.05, h * 0.45, new THREE.Color(0.9, 1.6, 3.2), 0.9);
  g.add(outer, mid, core);
  // glow sprite: a radial-gradient canvas texture, additive, at the base
  const glowTex = ctex("flameGlow" + seed, 128, 128, (cg) => {
    const gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(120,180,255,0.9)"); gr.addColorStop(0.5, "rgba(60,110,255,0.35)"); gr.addColorStop(1, "rgba(40,80,255,0)");
    cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.2, 1.5, 2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.scale.setScalar(h * 1.6);
  glow.position.y = h * 0.18;
  glow.layers.set(NOINK);
  g.add(glow);
  g.userData = { h, ph: r() * 6.28, glow, outer, mid, core };
  return g;
};

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private fireLight: THREE.PointLight; private fireLight2: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#141c3c", 30, 400);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number }[] = [];
  private lakeMat: THREE.MeshLambertMaterial;
  private lakeGlints: THREE.Mesh[] = [];
  private flames: THREE.Group[] = [];
  private flames2: THREE.Group[] = [];
  private stars: THREE.Points;
  private smokePlanes: THREE.Mesh[] = [];
  private smokeBase: { x: number; y: number; z: number; ph: number }[] = [];
  private vapourPlanes: THREE.Mesh[] = [];
  private vapourBase: { x: number; y: number; z: number; ph: number }[] = [];
  private motes: THREE.InstancedMesh;
  private motesBase: { x: number; y: number; z: number; ph: number }[] = [];
  private slabs: THREE.Group;
  private baskets: THREE.Group;
  private field: THREE.Group;
  private field2: THREE.Group;
  private rimMat: THREE.MeshBasicMaterial;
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
    const discTex = () => ctex("moonDiscIjen", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("moonHaloIjen", 256, 256, (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
      g.putImageData(im, 0, 0);
    });
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.2, 2.4, 2.8), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#2a3454", "#14141c", 0.35);
    this.sun = new THREE.DirectionalLight("#b8c8e8", 0.9);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.fill = new THREE.DirectionalLight("#3a4a7a", 0.2);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    // the blue fire's own light: one blue point light over the main field
    // (intensity 60, decay 2: at 5 m it gives ~2.4, enough to rim-light the
    // miner and the sulfur slabs blue) + a dimmer one over the Dallol cluster.
    this.fireLight = new THREE.PointLight(new THREE.Color(0.35, 0.6, 2.2), 60, 30, 2);
    this.fireLight.position.set(-7, 2.5, 4);
    R.add(this.fireLight);
    this.fireLight2 = new THREE.PointLight(new THREE.Color(0.35, 0.6, 2.2), 20, 22, 2);
    this.fireLight2.position.set(10, 1.8, 2);
    R.add(this.fireLight2);
    this.cloudMaps = {
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
      dawn: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dawn.cloud)),
    };
    for (let i = 0; i < 16; i++) {
      const ring = i % 2, a = (i / 16) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.night[i % 4], color: new THREE.Color(0.5, 0.55, 0.7), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- stars: 150 tiny white points high in the night sky (Points, fog
    // off, NOINK). Hidden in dawn shots (update toggles). ----
    {
      const sr = rng(SEED + 500);
      const pos = new Float32Array(150 * 3);
      for (let i = 0; i < 150; i++) {
        const a = sr() * Math.PI * 2, r = 700 + sr() * 200, y = 100 + sr() * 420;
        pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r;
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#d8e0f0", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
      this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
      R.add(this.stars);
    }

    // ---- ground: dark volcanic rock everywhere + a slightly lighter crater
    // floor disc (radius 45) + the dirt Paltuding path south (z 8..42). ----
    const b = new Batch();
    const rockTex = ctex("rockIjen", 512, 512, (g, r) => {
      g.fillStyle = "#241F28"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4200; i++) {
        g.fillStyle = ["#1A161E", "#2E2833", "#332A24", "#3A3230", "#4A3A2A"][Math.floor(r() * 5)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
      }
    });
    rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping; rockTex.repeat.set(60, 60);
    M.rock = lam("rockIjen", () => ({ map: rockTex, color: "#8A8078" }));
    b.add(quadUp(-350, 350, -350, 350, 1, 1), M.rock);
    const floorTex = ctex("floorIjen", 512, 512, (g, r) => {
      g.fillStyle = "#2E2833"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 3000; i++) {
        g.fillStyle = ["#241F28", "#3A3238", "#4A3A2E", "#5A4A34", "#6A5A3A"][Math.floor(r() * 5)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
      }
    });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(8, 8);
    const floorM = new THREE.MeshLambertMaterial({ map: floorTex });
    const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(45, 48), floorM);
    floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = 0.01; floorDisc.receiveShadow = true;
    R.add(floorDisc);
    // the Paltuding path: a dirt strip from the fire field (z 8) to the south
    // saddle (z 42), 2.4 m wide, y 0.02.
    const pathTex = ctex("pathIjen", 256, 256, (g, r) => {
      g.fillStyle = "#5A4A38"; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = ["#4A3A2E", "#6A5A48", "#3A2E24", "#7A6A52"][Math.floor(r() * 4)];
        g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
      }
    });
    pathTex.wrapS = pathTex.wrapT = THREE.RepeatWrapping; pathTex.repeat.set(1, 6);
    const pathM = new THREE.MeshLambertMaterial({ map: pathTex });
    b.add(quadUp(-1.2, 1.2, 8, 42, 1, 1, 0.02), pathM);
    b.build(R);
    // path marker posts: two short posts with a yellow band at z 24 and 32.
    {
      const postM = lam("pathPost", () => ({ color: "#3A2E24" }));
      const bandM = lam("pathBand", () => ({ color: "#C8A83A" }));
      for (const [px, pz] of [[1.3, 24], [-1.3, 32]] as const) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), postM);
        post.position.set(px, 0.5, pz); post.castShadow = true; R.add(post);
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), bandM);
        band.position.set(px, 0.85, pz); R.add(band);
      }
    }

    // ---- THE LAKE: turquoise acid disc, centre (0, 0, -16), radius 15 m.
    // The material colour is set per phase in update() from LOOK water
    // (dark at night, turquoise at dawn). Three additive glint strips cross
    // it so the surface reads as water, not a flat painted disc. ----
    this.lakeMat = new THREE.MeshLambertMaterial({ color: "#0e2a30" });
    const lake = new THREE.Mesh(new THREE.CircleGeometry(15, 48), this.lakeMat);
    lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.05, -16); lake.receiveShadow = true;
    R.add(lake);
    for (let i = 0; i < 3; i++) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(9 + i * 3, 0.5),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.1, 1.0), transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
      gl.rotation.x = -Math.PI / 2; gl.rotation.z = 0.2 + i * 0.25;
      gl.position.set(-4 + i * 4, 0.09 + i * 0.01, -18 + i * 3);
      gl.layers.set(NOINK);
      this.lakeGlints.push(gl); R.add(gl);
    }

    // ---- THE CRATER RIM: a ring of dark rock mounds, radius 42-55 m,
    // heights 8-16 m, seeded. The south saddle (z +42, the path exit) is
    // low (5-6 m) so the path reads as leaving the crater. Unlit flat
    // silhouettes (fog off) so the rim reads at night too; update() tints
    // it per phase. ----
    this.rimMat = new THREE.MeshBasicMaterial({ color: "#1E1A26", fog: false });
    {
      const rr = rng(SEED + 21);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + rr() * 0.1;
        const rad = 44 + rr() * 10;
        const south = Math.abs(a - Math.PI / 2) < 0.45;
        const h = south ? 5 + rr() * 1.5 : 8 + rr() * 8;
        const w = 12 + rr() * 8;
        const mound = new THREE.Mesh(new THREE.ConeGeometry(w / 2, h, 7), this.rimMat);
        mound.position.set(Math.cos(a) * rad, h / 2 - 1, Math.sin(a) * rad);
        mound.rotation.y = rr() * 6.28;
        R.add(mound);
      }
    }

    // ---- THE BLUE FIRE FIELD: 7 tongues around (-7, 0, 4), heights 2-5 m.
    // The 5 m hero tongue is the tallest. Vents (dark recesses) + ceramic
    // pipes + a glowing crack at the base. The field group is toggled per
    // phase in update() (night only). ----
    {
      const field = new THREE.Group();
      const spots: [number, number, number][] = [
        [-1.5, 0.5, 5.0], [-0.8, -0.6, 3.2], [0, 0, 4.2], [0.7, 0.8, 2.6],
        [1.4, -0.3, 3.8], [-0.2, 1.2, 2.2], [1.0, -1.1, 4.6],
      ];
      spots.forEach(([dx, dz, h], i) => {
        const fl = mkFlame(h, SEED + 100 + i);
        fl.position.set(-7 + dx, 0, 4 + dz);
        field.add(fl); this.flames.push(fl);
      });
      // vents: dark recessed boxes at the flame bases
      const ventM = lam("ventDark", () => ({ color: "#120E12" }));
      for (const [vx, vz] of [[-7.6, 4.4], [-6.4, 3.6], [-7.0, 5.0]] as const) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.6), ventM);
        vent.position.set(vx, 0.12, vz); field.add(vent);
      }
      // glowing crack: a thin emissive-blue box along the field base
      const crack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.25),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.8, 2.5), fog: false }));
      crack.position.set(-7, 0.06, 4.6); crack.rotation.y = 0.15; crack.layers.set(NOINK);
      field.add(crack);
      // ceramic pipes: 6 tilted cylinders stuck into the vents, grey-beige
      const pipeM = lam("pipeCeramic", () => ({ color: "#B8A890" }));
      const pr = rng(SEED + 31);
      for (let i = 0; i < 6; i++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.2, 10), pipeM);
        pipe.position.set(-8.2 + pr() * 2.4, 0.35, 3.2 + pr() * 1.6);
        pipe.rotation.set(0.5 + pr() * 0.3, 0, 0.4 + pr() * 0.4);
        pipe.castShadow = true;
        field.add(pipe);
      }
      // yellow sulfur slabs: bright yellow boxes heaped near the vents
      const sulfM = lam("sulfurYellow", () => ({ color: "#E8C83A" }));
      const sr2 = rng(SEED + 41);
      for (let i = 0; i < 9; i++) {
        const s = 0.35 + sr2() * 0.35;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.6, s), sulfM);
        slab.position.set(-8.6 + sr2() * 3.2, s * 0.3, 5.2 + sr2() * 1.6);
        slab.rotation.y = sr2() * 6.28; slab.castShadow = true;
        field.add(slab);
      }
      R.add(field);
      this.field = field;
    }

    // ---- the second fire cluster ("Dallol", shot 6 ONLY): 3 small tongues
    // at (12, 0, -10), across the lake from the main field. Hidden in every
    // other shot (update toggles). ----
    {
      const field2 = new THREE.Group();
      const spots2: [number, number, number][] = [[0, 0, 2.2], [0.9, 0.5, 1.6], [-0.8, -0.4, 2.8]];
      spots2.forEach(([dx, dz, h], i) => {
        const fl = mkFlame(h, SEED + 200 + i);
        fl.position.set(10 + dx, 0, 2 + dz);
        field2.add(fl); this.flames2.push(fl);
      });
      field2.visible = false;
      R.add(field2);
      this.field2 = field2;
    }

    // ---- sulfur slabs at the miner work spot (shot 10 only): yellow blocks
    // the miner breaks with his hammer, at (-5, 0, 6). ----
    {
      const slabs = new THREE.Group();
      const sulfM2 = lam("sulfurSlab", () => ({ color: "#E8C83A" }));
      const sr3 = rng(SEED + 51);
      for (let i = 0; i < 5; i++) {
        const s = 0.4 + sr3() * 0.25;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.55, s), sulfM2);
        slab.position.set(-6.6 + sr3() * 1.0, s * 0.27, 5.6 + sr3() * 0.8);
        slab.rotation.y = sr3() * 6.28; slab.castShadow = true;
        slabs.add(slab);
      }
      slabs.visible = false;
      R.add(slabs); this.slabs = slabs;
    }

    // ---- miner baskets on the ground (shot 12 only): two woven baskets with
    // yellow sulfur heaps, beside the miner at the rim (1.6, 0, 34). ----
    {
      const bk = new THREE.Group();
      const basketM = lam("basketWoven", () => ({ color: "#A8763E" }));
      const sulfM3 = lam("basketSulfur", () => ({ color: "#E8C83A" }));
      for (const bx of [-0.1, 0.35]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), basketM);
        b.position.set(bx, 0.2, 34.8); b.castShadow = true; bk.add(b);
        const heap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), sulfM3);
        heap.scale.set(1, 0.6, 1); heap.position.set(bx, 0.42, 34.8); bk.add(heap);
      }
      bk.visible = false;
      R.add(bk); this.baskets = bk;
    }

    // ---- dead trees (Hutan Mati): 5 bleached skeletal trunks near the south
    // rim (x -14..14, z 30..40), grey, no leaves. ----
    {
      const trunkM = lam("deadTrunk", () => ({ color: "#8A8578" }));
      const dr = rng(SEED + 61);
      for (let i = 0; i < 5; i++) {
        const tx = -14 + dr() * 28, tz = 30 + dr() * 9, th = 3 + dr() * 1.5;
        const g = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, th, 7), trunkM);
        trunk.position.y = th / 2; trunk.castShadow = true; g.add(trunk);
        for (let bI = 0; bI < 2; bI++) {
          const br = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.07), trunkM);
          br.position.set((dr() - 0.5) * 0.5, th * (0.6 + bI * 0.2), 0);
          br.rotation.z = (dr() - 0.5) * 1.6;
          g.add(br);
        }
        g.position.set(tx, 0, tz);
        g.rotation.y = dr() * 6.28;
        R.add(g);
      }
    }

    // ---- sulfur smoke planes: translucent blue-grey planes over the fire
    // field (night shots only). Only 4 planes at low opacity: stacked planes
    // compound opacity, and smoke must soften, never whiten. Oscillation
    // only, never cumulative drift. ----
    const smokeM = new THREE.MeshBasicMaterial({ color: "#6A7A9A", transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide });
    const smokeSpots: [number, number, number][] = [[-7, 2.2, 4], [-9, 3.0, 5], [-5, 2.6, 3], [-7, 3.4, 6]];
    for (let i = 0; i < smokeSpots.length; i++) {
      const [mx, my, mz] = smokeSpots[i];
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), smokeM.clone());
      mp.position.set(mx, my, mz);
      mp.layers.set(NOINK);
      R.add(mp); this.smokePlanes.push(mp); this.smokeBase.push({ x: mx, y: my, z: mz, ph: i * 1.7 });
    }

    // ---- lake vapour planes: thin white planes over the lake (dawn shots
    // only), same oscillation rule as the smoke. ----
    const vapM = new THREE.MeshBasicMaterial({ color: "#D8E8E8", transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide });
    const vapSpots: [number, number, number][] = [[0, 1.0, -16], [-6, 1.4, -20], [6, 1.2, -12]];
    for (let i = 0; i < vapSpots.length; i++) {
      const [mx, my, mz] = vapSpots[i];
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.5), vapM.clone());
      mp.position.set(mx, my, mz);
      mp.layers.set(NOINK);
      R.add(mp); this.vapourPlanes.push(mp); this.vapourBase.push({ x: mx, y: my, z: mz, ph: i * 2.1 });
    }

    // ---- sulfur motes: small soft yellow-white motes near the vents,
    // visible in night shots 4 and 10. MeshBasicMaterial so they read bright
    // from every camera angle, oscillation instead of drift. 60 boxes,
    // 0.12 m, opacity 0.35, staying below face height. ----
    const moteGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    const moteM = new THREE.MeshBasicMaterial({ color: "#E8DCA8", transparent: true, opacity: 0.35, depthWrite: false });
    const N_M = 60;
    this.motes = new THREE.InstancedMesh(moteGeo, moteM, N_M);
    const mr = rng(SEED + 99);
    for (let i = 0; i < N_M; i++) {
      this.motesBase.push({ x: -9 + mr() * 4, y: 0.2 + mr() * 1.1, z: 2.5 + mr() * 3, ph: mr() * 6.28 });
    }
    this.motes.frustumCulled = false; this.motes.layers.set(NOINK); R.add(this.motes);
  }

  /** camera-relative moon/sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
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
    const night = phase === "night";
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig: camera-relative moon frozen per shot, two-tone uniforms, shadow fit ----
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
    // ---- sky, fog, moon/sun disc / halo, clouds, rim tint, lake colour ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = this.sunHalo.visible = true;
    const discCol = night ? new THREE.Color(2.2, 2.4, 2.8) : new THREE.Color(6.0, 4.8, 3.0);
    (this.sunDisc.material as THREE.SpriteMaterial).color.copy(discCol);
    this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
    const discDeg = night ? 1.4 : 1.7;
    this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(discDeg)));
    this.sunHalo.position.copy(this.sunDisc.position);
    const haloDeg = night ? 12 : 24;
    this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(haloDeg)));
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(night ? 0.7 : 1.3);
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      const base = this.cloudBase[i];
      m.position.set(base.x + t * 1.5, base.y, base.z);
      if (m.position.x > 750) m.position.x -= 1500;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[phase][i % 4];
      mat.color.setScalar(night ? 0.5 : 0.95);
    }
    // Rim tint per phase (unlit silhouette, fog off): near-black blue at
    // night, warm brown-grey at dawn.
    this.rimMat.color.set(night ? "#1E1A26" : "#4A3A34");
    // Lake colour per phase (unlit target via LOOK water mid): dark at night,
    // turquoise at dawn. Glints read only at dawn.
    untone(K.water.mid, this.lakeMat.color);
    for (const gl of this.lakeGlints) {
      (gl.material as THREE.MeshBasicMaterial).opacity = night ? 0.06 : 0.28;
    }
    // Stars only at night.
    this.stars.visible = night;
    // ---- the blue fire: visible ONLY at night. In dawn shots the flames are
    // invisible (facts: daylight washes them out), so the field hides and the
    // lake takes the shot. Flicker: each tongue breathes in height (seeded
    // noise) and sways, never frozen; the glow pulses with it. ----
    this.field.visible = night;
    this.fireLight.intensity = night ? 60 : 0;
    if (night) {
      for (const fl of this.flames) {
        const u = fl.userData as { h: number; ph: number; glow: THREE.Sprite; outer: THREE.Mesh; mid: THREE.Mesh; core: THREE.Mesh };
        const breathe = 1 + 0.10 * Math.sin(t * 7 + u.ph) + 0.05 * Math.sin(t * 13 + u.ph * 2.3);
        fl.scale.set(1, breathe, 1);
        fl.rotation.z = 0.05 * Math.sin(t * 3.2 + u.ph);
        (u.glow.material as THREE.SpriteMaterial).opacity = 0.75 + 0.25 * Math.sin(t * 9 + u.ph);
      }
    }
    // The Dallol cluster shows ONLY in shot 6 (its own light follows it).
    this.field2.visible = night && id === 6;
    this.fireLight2.intensity = night && id === 6 ? 20 : 0;
    if (this.field2.visible) {
      for (const fl of this.flames2) {
        const u = fl.userData as { h: number; ph: number; glow: THREE.Sprite };
        const breathe = 1 + 0.10 * Math.sin(t * 7 + u.ph) + 0.05 * Math.sin(t * 13 + u.ph * 2.3);
        fl.scale.set(1, breathe, 1);
        (u.glow.material as THREE.SpriteMaterial).opacity = 0.75 + 0.25 * Math.sin(t * 9 + u.ph);
      }
    }
    // ---- sulfur smoke (night shots) / lake vapour (dawn shots) ----
    // Oscillation only: x sways +-3 m, y bobs +-0.3 m, opacity breathes.
    const smokeOn = night;
    for (let i = 0; i < this.smokePlanes.length; i++) {
      const mp = this.smokePlanes[i], base = this.smokeBase[i];
      mp.visible = smokeOn;
      const x = base.x + Math.sin(t * 0.15 + base.ph) * 3;
      mp.position.set(x, base.y + Math.sin(t * 0.4 + base.ph) * 0.3, base.z);
      (mp.material as THREE.MeshBasicMaterial).opacity = 0.10 + 0.03 * Math.sin(t * 0.5 + base.ph);
    }
    const vapOn = !night;
    for (let i = 0; i < this.vapourPlanes.length; i++) {
      const mp = this.vapourPlanes[i], base = this.vapourBase[i];
      mp.visible = vapOn;
      const x = base.x + Math.sin(t * 0.12 + base.ph) * 4;
      mp.position.set(x, base.y + Math.sin(t * 0.3 + base.ph) * 0.25, base.z);
      (mp.material as THREE.MeshBasicMaterial).opacity = 0.10 + 0.03 * Math.sin(t * 0.4 + base.ph);
    }
    // ---- sulfur motes near the vents (shots 4 and 10 only) ----
    this.motes.visible = id === 4 || id === 10;
    if (this.motes.visible) {
      const fallH = 1.3;
      for (let i = 0; i < this.motesBase.length; i++) {
        const a = this.motesBase[i];
        const y = fallH - ((t * 0.5 + a.ph) % fallH);
        const x = a.x + Math.sin(t * 0.5 + a.ph) * 1.0;
        this.q.identity();
        this.m4.compose(this.v.set(x, Math.max(0.1, y), a.z), this.q, this.sc.set(1, 1, 1));
        this.motes.setMatrixAt(i, this.m4);
      }
      this.motes.instanceMatrix.needsUpdate = true;
    }
    // ---- shot-only props ----
    this.slabs.visible = id === 10;
    this.baskets.visible = id === 12;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = night ? "#9ab0e8" : "#ffcf9e";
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
