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
import { ctex, cloudHD, rng, rockVolcanic, craterWallTex, lakeAcidTex, sulfurTex, pathDirtTex, ridgePanorama, flameTongue, groundPainted } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, minerZ } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

/** one blue flame tongue as its own group (base at local 0,0,0, height h):
 *  PAINTED ILLUSTRATION REBUILD (2026-12-06, wowo: still too rough, not like
 *  Ricks Clips): the old 3 stacked additive CONES read as perfect triangles
 *  with hard straight edges, the single biggest "kasar" tell in S01/S03/S05.
 *  Now each tongue is a PAINTED flame (flameTongue canvas: wavy teardrop,
 *  layered blue gradients, pale core, thin licks) on an additive sprite, so
 *  the fire reads as painted gas flame, never as a triangle. Two sprites per
 *  tongue (outer tongue + smaller brighter core), one of 3 painted variants,
 *  each with its own lean (stored in userData, swayed in update). Sprites
 *  always face the camera, which is the illustrated look; additive blending
 *  makes overlap order irrelevant. */
const mkFlame = (h: number, seed: number) => {
  const g = new THREE.Group();
  const r = rng(seed);
  // RIDGEREBUILD2: 4 painted lean variants (was 3), and each tongue gets its
  // own width (0.20-0.30h, stored in userData so flickerFlames keeps it), so
  // S03/S05 stop reading as a row of identical columns.
  const variant = Math.floor(r() * 4);
  const tex = flameTongue("flameTongueV" + variant, variant);
  const wdt = 0.20 + r() * 0.10;
  // Narrower + dimmer than the first proof: the old outer (0.30h wide, colour
  // up to 1.9) bloomed into straight vertical pillars and the tongues merged
  // into one blue wall. Now ~0.24h wide, blue capped at 1.3 so only the core
  // blooms, opacity 0.85.
  const outer = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(0.35, 0.6, 1.3), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  outer.scale.set(h * wdt, h * 1.12, 1);
  outer.position.y = h * 0.56;
  outer.layers.set(NOINK);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(0.7, 1.0, 2.0), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  core.scale.set(h * 0.15, h * 0.55, 1);
  core.position.y = h * 0.275;
  core.layers.set(NOINK);
  g.add(outer, core);
  // glow sprite: a radial-gradient canvas texture, additive, at the base.
  // FIX ROUND 1: was h*1.6 at opacity ~0.75-1.0 = the washout halo that
  // turned the whole field white. Now h*0.8 (the first painted proof still
  // washed out at h*1.05: the wide glow of 11 tongues merged into pillars).
  const glowTex = ctex("flameGlow" + seed, 128, 128, (cg) => {
    const gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(90,140,255,0.85)"); gr.addColorStop(0.5, "rgba(50,90,255,0.3)"); gr.addColorStop(1, "rgba(30,60,255,0)");
    cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0.9, 1.1, 2.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.scale.setScalar(h * 0.55);
  glow.position.y = h * 0.15;
  glow.layers.set(NOINK);
  g.add(glow);
  // per-flame lean: each tongue bends a different way, never straight up.
  // Applied as sprite material rotation in update() (sprites always face the
  // camera, so group rotation would not lean the painted tongue on screen).
  // RIDGEREBUILD2: lean range widened 0.30 -> 0.55 so the S-curve reads at
  // full frame height in S03/S05.
  const lean = (r() - 0.5) * 0.55;
  g.userData = { h, w: wdt, ph: r() * 6.28, glow, outer, core, lean };
  return g;
};

/** Flicker for one flame cluster: each painted tongue breathes in height
 *  (seeded noise), sways around its lean, and its glow pulses. The sprite
 *  base stays on the ground (position.y follows the breathing scale). */
const flickerFlames = (list: THREE.Group[], t: number) => {
  for (const fl of list) {
    const u = fl.userData as { h: number; w: number; ph: number; glow: THREE.Sprite; outer: THREE.Sprite; core: THREE.Sprite; lean: number };
    const breathe = 1 + 0.14 * Math.sin(t * 7 + u.ph) + 0.07 * Math.sin(t * 13 + u.ph * 2.3);
    const sway = 0.08 * Math.sin(t * 3.2 + u.ph);
    u.outer.scale.set(u.h * u.w, u.h * 1.12 * breathe, 1);
    u.outer.position.y = (u.h * 1.12 * breathe) / 2;
    (u.outer.material as THREE.SpriteMaterial).rotation = u.lean + sway;
    u.core.scale.set(u.h * 0.15, u.h * 0.55 * breathe, 1);
    u.core.position.y = (u.h * 0.55 * breathe) / 2;
    (u.core.material as THREE.SpriteMaterial).rotation = u.lean * 0.7 + sway;
    (u.glow.material as THREE.SpriteMaterial).opacity = 0.35 + 0.15 * Math.sin(t * 9 + u.ph);
  }
};

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private fireLight: THREE.PointLight; private fireLight2: THREE.PointLight;
  private fireLight3: THREE.PointLight; private minerLight: THREE.PointLight;
  private lakeLight: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#141c3c", 30, 400);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  private lakeMat: THREE.MeshLambertMaterial;
  private lakeInnerMat: THREE.MeshLambertMaterial;
  private lakeGlints: THREE.Mesh[] = [];
  private flames: THREE.Group[] = [];
  private fireGlow: THREE.Mesh;
  private dallolGlow: THREE.Mesh;
  private flames2: THREE.Group[] = [];
  private pathFlames: THREE.Group[] = [];
  private stars: THREE.Points;
  private smokePuffs: THREE.Sprite[] = [];
  private smokeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private vapourDiscs: THREE.Mesh[] = [];
  private vapourBase: { x: number; y: number; z: number; ph: number }[] = [];
  private motes: THREE.Sprite[] = [];
  private motesBase: { x: number; y: number; z: number; ph: number }[] = [];
  private slabs: THREE.Group;
  private baskets: THREE.Group;
  private field: THREE.Group;
  private field2: THREE.Group;
  private pathFire: THREE.Group;
  private ridgeNear: THREE.Mesh;
  private ridgeFar: THREE.Mesh;
  private ridgeMaps: Record<Phase, { near: THREE.Texture; far: THREE.Texture }>;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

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
    // (intensity 90, decay 2: at 5 m it gives ~3.6, enough to rim-light the
    // miner and the sulfur slabs blue) + a dimmer one over the Dallol cluster.
    // FIX ROUND 1: was 60, too dim to lift the night shots out of black;
    // the brighter pool also makes the lake read instead of vanishing.
    this.fireLight = new THREE.PointLight(new THREE.Color(0.35, 0.6, 2.2), 90, 30, 2);
    this.fireLight.position.set(-7, 2.5, 4);
    R.add(this.fireLight);
    this.fireLight2 = new THREE.PointLight(new THREE.Color(0.35, 0.6, 2.2), 30, 22, 2);
    this.fireLight2.position.set(10, 1.8, 2);
    R.add(this.fireLight2);
    // BATCH2-FIX1 (dark band S03/S04): ablation PROVED the dark horizontal
    // band in S03/S04 is the crater bowl's far wall in shadow (removing the
    // bowl lifted the band region from lum ~91 to ~128; removing the lake
    // changed nothing). The wall faces away from the camera-relative moon,
    // so no directional light ever hits it. This cool point light hangs over
    // the lake (0, 6, -16), night only, and lifts the bowl wall + lake
    // surface + shore just enough to read as dark rock/water instead of a
    // black ribbon. Decay 2, distance 55: at the bowl wall (~16 m) it gives
    // ~0.6, at the fire field (~22 m) only ~0.3, so the fire shots (S01,
    // S05, S10, S11) barely move; the lake shots (S02, S03, S04, S06) gain.
    this.lakeLight = new THREE.PointLight(new THREE.Color(0.5, 0.65, 1.0), 0, 55, 2);
    this.lakeLight.position.set(0, 6, -16);
    R.add(this.lakeLight);
    // FIX ROUND 1 (S11): a small blue fire light by the Paltuding path so
    // the carry shot has blue fire in the background, and a cool fill light
    // that follows the miner in S10/S11 so he never reads as a silhouette.
    this.fireLight3 = new THREE.PointLight(new THREE.Color(0.35, 0.6, 2.2), 0, 18, 2);
    this.fireLight3.position.set(-3.5, 1.8, 16);
    R.add(this.fireLight3);
    this.minerLight = new THREE.PointLight(new THREE.Color(0.55, 0.65, 1.15), 0, 13, 2);
    this.minerLight.position.set(-6, 2.5, 6.5);
    R.add(this.minerLight);
    this.cloudMaps = {
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
      dawn: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dawn.cloud)),
    };
    // FIX ROUND 1 (wowo: kaku): clouds were 16 identical blob planes
    // (same width steps, same 2:1 aspect, same height steps, same opacity).
    // Now every cloud differs: width 120-260 m, height ratio 0.28-0.55,
    // slight roll, its own opacity, heights scattered 90-230 m, so the sky
    // reads as ragged cloud, not a row of matching blobs.
    for (let i = 0; i < 16; i++) {
      const ring = i % 2, a = (i / 16) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.night[i % 4], color: new THREE.Color(0.5, 0.55, 0.7), transparent: true, depthWrite: false, fog: false, opacity: 0.4 + (i % 5) * 0.08 }));
      const w = 120 + ((i * 37) % 4) * 35 + (i % 3) * 12;
      const h = w * (0.28 + (i % 4) * 0.07);
      m.position.set(Math.cos(a) * d, 90 + (i % 5) * 28 + (i % 3) * 9, Math.sin(a) * d); m.scale.set(w, h, 1);
      m.rotation.z = ((i * 13) % 7 - 3) * 0.04;
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w, h, op: 0.4 + (i % 5) * 0.08 }); R.add(m);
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
    // RICKSTYLE: one ground plane only, rich procedural volcanic rock
    // (cracks, tone drift, sulfur stains, speckles). The old separate
    // crater-floor disc (r45, y 0.01) is REMOVED: its edge was a candidate
    // for the black horizontal line across S01/S05/S10 in fix1.
    // PAINTED ILLUSTRATION REBUILD: the old ground was one 512 noise texture
    // repeated 60x60 = flat dark speckle. Now a painted crater floor
    // (groundPainted: big tone patches, long cracks, painted pebbles, sulfur
    // flecks) repeated 10x10, so features sit at metre scale.
    const rockTex = groundPainted("groundRicks");
    rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping; rockTex.repeat.set(10, 10);
    M.rock = lam("rockRicks", () => ({ map: rockTex, color: "#9A9088" }));
    b.add(quadUp(-350, 350, -350, 350, 1, 1), M.rock);
    // the Paltuding path: a dirt strip from the fire field (z 8) to the south
    // saddle (z 42), 2.4 m wide, y 0.02.
    const pathTex = pathDirtTex("pathRicks");
    pathTex.wrapS = pathTex.wrapT = THREE.RepeatWrapping; pathTex.repeat.set(1, 6);
    const pathM = new THREE.MeshLambertMaterial({ map: pathTex });
    // FIX ROUND 1 (wowo: kaku): the old single perfect quad read as a brown
    // carpet in S07. Now 9 segments, each with its own centre offset and
    // half-width, so the path wanders and its edges are wavy like a worn
    // footpath. PAINTED REBUILD: the wander was still too small (+-0.3 m) so
    // the path read as a straight carpet in S07; now +-0.7 m centre offset
    // and 0.8-1.6 m half-width.
    {
      const pr = rng(SEED + 71);
      for (let s = 0; s < 9; s++) {
        const z0 = 8 + s * (34 / 9), z1 = 8 + (s + 1) * (34 / 9);
        const cx = (pr() - 0.5) * 1.4, hw = 0.8 + pr() * 0.8;
        b.add(quadUp(cx - hw, cx + hw, z0, z1, 1, 1, 0.02), pathM);
      }
    }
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
    // FIX ROUND 1 (wowo: kaku): the old lake was ONE perfect flat circle
    // (CircleGeometry r15, one colour) + 3 dead-straight glint strips, so
    // S02 read it as a dark puddle and S07 as a flat teal disc with ruler
    // lines. Now: (a) the shoreline is jittered, no perfect circle; (b) a
    // darker deep centre disc (r 10.5) gives the water depth; (c) a rocky
    // shore ring + 14 irregular boulders break the edge; (d) a shallow
    // crater bowl (open cone wall) holds the lake, so it reads as a crater
    // lake, not a disc pasted on the floor; (e) glints are small scattered
    // elliptical patches, never straight strips. The material colour is set
    // per phase in update() from LOOK water (dark at night, turquoise at
    // dawn). ----
    // RICKSTYLE: the water carries its own procedural acid texture
    // (turquoise gradient, milky streaks, bubbles, foam) instead of one
    // flat colour, so it reads as chemical lake water, not a teal disc.
    this.lakeMat = new THREE.MeshLambertMaterial({ map: lakeAcidTex("lakeRicks"), color: "#BFE8E0" });
    const jitterDisc = (geo: THREE.CircleGeometry, amp: number, seed: number) => {
      const pos = geo.attributes.position as THREE.BufferAttribute, jr = rng(seed);
      const ph1 = jr() * 6.28, ph2 = jr() * 6.28;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), rr = Math.hypot(x, y);
        if (rr < 0.5) continue;
        const th = Math.atan2(y, x);
        const k = 1 + amp * (0.6 * Math.sin(3 * th + ph1) + 0.4 * Math.sin(7 * th + ph2));
        pos.setX(i, x * k); pos.setY(i, y * k);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const lakeGeo = jitterDisc(new THREE.CircleGeometry(15, 72), 0.13, SEED + 81);
    const lake = new THREE.Mesh(lakeGeo, this.lakeMat);
    lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.05, -16); lake.receiveShadow = true;
    R.add(lake);
    // shallow shelf: a pale turquoise ring (r15-20) hugging the water edge,
    // so the lake reads wider than the main disc, especially in S02.
    const shelf = new THREE.Mesh(new THREE.RingGeometry(14.5, 20, 72),
      new THREE.MeshLambertMaterial({ map: lakeAcidTex("lakeShelf"), color: "#8FD8CC", transparent: true, opacity: 0.85 }));
    shelf.rotation.x = -Math.PI / 2; shelf.position.set(0, 0.06, -16); shelf.receiveShadow = true;
    R.add(shelf);
    // deep centre: darker, slightly higher, so the middle reads deeper
    this.lakeInnerMat = new THREE.MeshLambertMaterial({ color: "#081a20" });
    const innerGeo = jitterDisc(new THREE.CircleGeometry(10.5, 48), 0.10, SEED + 82);
    const inner = new THREE.Mesh(innerGeo, this.lakeInnerMat);
    inner.rotation.x = -Math.PI / 2; inner.position.set(0.6, 0.07, -16.5); inner.receiveShadow = true;
    R.add(inner);
    // rocky shore ring: a RING (not a disc) of textured rock around the
    // water edge, so no disc edge can draw a straight line across the lake.
    const shore = new THREE.Mesh(new THREE.RingGeometry(15.5, 20.5, 72),
      new THREE.MeshLambertMaterial({ map: rockVolcanic("shoreRicks"), color: "#8A8078" }));
    shore.rotation.x = -Math.PI / 2; shore.position.set(0, 0.04, -16); shore.receiveShadow = true;
    R.add(shore);
    // crater bowl: a shallow open cone wall around the lake (top r 21,
    // bottom r 14.5, 2.2 m tall) so the lake sits IN the crater.
    // RICKSTYLE: bowl lowered (2.2 -> 1.4 m) and given the stratified
    // crater-wall texture, so its top edge sits low and textured, not a
    // sharp dark rim line across the lake shots.
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(21, 14.5, 1.4, 48, 1, true),
      new THREE.MeshLambertMaterial({ map: craterWallTex("bowlRicks"), color: "#B0A898", side: THREE.DoubleSide }));
    bowl.position.set(0, 0.65, -16); bowl.receiveShadow = true;
    // BLACK-LINE FIX (2026-12-06, hunt proven by local render, see RICKSTYLE.md):
    // the bowl stays in the main render but MUST be on the NOINK layer. Its top
    // rim is a ~170 deg normal crease (up-facing lake/ground above, down-and-out
    // flaring wall below), so the ink pass drew a thick black crease line along
    // the whole near rim arc, straight across S01/S02/S05/S10 (it even crossed
    // the flames, because flames are NOINK and write no depth). The earlier
    // "floor disc edge" diagnosis was wrong: the disc was removed in the Ricks
    // pivot and the line survived. Ablation proof: local still S01 f44 is
    // bit-identical to the GitHub run #3 still; with the bowl on NOINK the
    // line vanishes from both the still and the ink mask (inkDebug=1), while
    // the bowl itself still renders. Same pattern as the rim mounds (NOINK).
    bowl.layers.set(NOINK);
    R.add(bowl);
    // shore boulders: 14 irregular rocks around the water edge, each a
    // different size, squash and tilt, half-buried. PAINTED REBUILD: the old
    // flat dark colours read as black blobs in S07/S09 (no texture, no light
    // catch). Now the volcanic rock texture, like the scattered boulders.
    {
      const br = rng(SEED + 84);
      const shoreBoulderMat = new THREE.MeshLambertMaterial({ map: rockVolcanic("shoreBoulderRicks"), color: "#D8D0C8" });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + br() * 0.3, rad = 15.2 + br() * 1.8;
        const s = 0.5 + br() * 0.7;
        const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), shoreBoulderMat);
        boulder.position.set(Math.cos(a) * rad, s * 0.25, -16 + Math.sin(a) * rad);
        boulder.scale.set(1 + br() * 0.6, 0.55 + br() * 0.35, 1 + br() * 0.5);
        boulder.rotation.set(br() * 0.6, br() * 6.28, br() * 0.6);
        boulder.castShadow = true; boulder.receiveShadow = true;
        R.add(boulder);
      }
    }
    // glints: small scattered elliptical patches, never straight strips.
    for (let i = 0; i < 10; i++) {
      const gr = rng(SEED + 90 + i);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 16),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.1, 1.0), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
      gl.rotation.x = -Math.PI / 2; gl.rotation.z = gr() * 6.28;
      gl.scale.set(2.2 + gr() * 2.4, 0.5 + gr() * 0.5, 1);
      gl.position.set(-8 + gr() * 16, 0.09 + i * 0.005, -24 + gr() * 16);
      gl.layers.set(NOINK);
      gl.userData = { base: 0.10 + gr() * 0.12 };
      this.lakeGlints.push(gl); R.add(gl);
    }

    // ---- PAINTED RIDGE PANORAMAS (illustration rebuild 2026-12-06): the old
    // rim was 34+12+18 hemisphere mounds = perfect black domes, the single
    // biggest "kasar" complaint from wowo. Now two seamless painted panorama
    // cylinders (ridgePanorama canvas art: jagged crests, strata, cracks,
    // haze, low south saddle at the path exit): a near ridge (r 62, crest
    // 8-22 m, detailed) and a far ridge (r 150, crest 25-45 m, hazier and
    // softer). MeshBasicMaterial, so the painting IS the shading (no Lambert
    // light to flatten it); NOINK, so the ink pass never draws outlines on
    // them (same as the old mounds); fog OFF (RIDGEREBUILD2: dawn scene fog
    // is pale beige and was washing the painted ridges beige; haze is baked
    // into the painting instead). The
    // cylinders are tall enough (tops y 80 / 150) that their top edge sits
    // above the highest frame top in every shot (~26 deg), so no hard edge
    // ever shows against the sky sphere. Textures swap per phase in update().
    // RIDGEREBUILD2: crestAmp raised (near 9 -> 13, far 14 -> 19) so the
    // jagged crest has real vertical range on screen; the old 9 m at r 62
    // subtended too little angle to read as mountain relief.
    this.ridgeMaps = {
      night: {
        near: ridgePanorama("ridgeNearNight", "night", 80, -20, 12, 13),
        far: ridgePanorama("ridgeFarNight", "night", 150, -30, 30, 19),
      },
      dawn: {
        near: ridgePanorama("ridgeNearDawn", "dawn", 80, -20, 12, 13),
        far: ridgePanorama("ridgeFarDawn", "dawn", 150, -30, 30, 19),
      },
    };
    // transparent + depthWrite false: the panorama canvas is transparent
    // above the ridges, so the real sky sphere (gradient + clouds + stars)
    // shows through and the far ridge shows above the near ridge. Without
    // depthWrite false the transparent top would occlude the clouds behind it.
    // RIDGEREBUILD2: fog FALSE on both panoramas. The scene fog at dawn is
    // pale warm beige (#c8b8a8, near 35 far 450): at r 150 the far ridge was
    // 28% fogged toward beige, on top of the painted haze, which is a real
    // part of why the dawn ridges rendered as flat beige bands instead of
    // the dark purple painted in the canvas. Aerial perspective is already
    // baked into the painting (far layer blur + lighter colours); the
    // material must show the painting exactly.
    this.ridgeNear = new THREE.Mesh(
      new THREE.CylinderGeometry(62, 62, 100, 96, 1, true),
      new THREE.MeshBasicMaterial({ map: this.ridgeMaps.night.near, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    this.ridgeNear.position.y = 30;
    this.ridgeNear.layers.set(NOINK);
    R.add(this.ridgeNear);
    this.ridgeFar = new THREE.Mesh(
      new THREE.CylinderGeometry(150, 150, 180, 96, 1, true),
      new THREE.MeshBasicMaterial({ map: this.ridgeMaps.night.far, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    this.ridgeFar.position.y = 60;
    this.ridgeFar.layers.set(NOINK);
    R.add(this.ridgeFar);

    // ---- THE BLUE FIRE FIELD: 7 tongues around (-7, 0, 4).
    // FIX ROUND 1 (wowo: kaku): the old spots were 7 near-identical cones
    // in a neat arc with near-equal heights (2.2-5.0 m in a tidy spread).
    // Now heights jump unevenly (1.9-5.0 m, two tall heroes, one short
    // stub), positions scatter off the arc, and each tongue leans its own
    // way (mkFlame). The 5 m hero tongue stays the tallest. Vents (dark
    // recesses) + ceramic pipes + a glowing crack at the base. The field
    // group is toggled per phase in update() (night only). ----
    {
      const field = new THREE.Group();
      // RICKSTYLE: 11 tongues (was 7), heights 1.6-5.0 m in uneven jumps,
      // scattered wider, two tall heroes. The 5 m hero stays at (-8.7, 4.6)
      // so the projection check (hero tip) still holds.
      const spots: [number, number, number][] = [
        [-1.7, 0.6, 5.0], [-0.9, -0.8, 2.4], [0.1, 0.2, 4.4], [0.8, 1.0, 1.9],
        [1.6, -0.4, 3.7], [-0.3, 1.4, 2.8], [1.1, -1.3, 4.8],
        [-2.3, -1.2, 3.1], [2.2, 0.9, 2.2], [-0.6, -1.8, 4.1], [0.5, 1.9, 1.6],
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
      // ceramic pipes: 6 tilted cylinders stuck into the vents, grey-beige.
      // FIX ROUND 1: old pipes were near-identical (same length, same
      // tilt band). Now lengths 0.9-1.5 m, tilts 0.3-0.9 rad, some
      // half-buried, so they read as stuck-in crooked pipes, not a set.
      const pipeM = lam("pipeCeramic", () => ({ color: "#B8A890" }));
      const pr = rng(SEED + 31);
      for (let i = 0; i < 6; i++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.9 + pr() * 0.6, 10), pipeM);
        pipe.position.set(-8.2 + pr() * 2.4, 0.3 + pr() * 0.15, 3.2 + pr() * 1.6);
        pipe.rotation.set(0.3 + pr() * 0.6, 0, 0.3 + pr() * 0.6);
        pipe.castShadow = true;
        field.add(pipe);
      }
      // yellow sulfur slabs: bright yellow boxes heaped near the vents.
      // FIX ROUND 1: old slabs were identical cubes in a tidy row. Now
      // each slab is squashed/tilted differently, sunk to a different
      // depth, and yellow varies across 3 shades, plus small chips.
      const sulfTex = sulfurTex("sulfurRicks");
      const sulfM = lam("sulfurYellow", () => ({ map: sulfTex, color: "#E8C83A" }));
      const sulfM2 = lam("sulfurYellow2", () => ({ map: sulfTex, color: "#D8B828" }));
      const sulfM3 = lam("sulfurYellow3", () => ({ map: sulfTex, color: "#F0D84A" }));
      const sulfMs = [sulfM, sulfM2, sulfM3];
      const sr2 = rng(SEED + 41);
      for (let i = 0; i < 9; i++) {
        const s = 0.35 + sr2() * 0.35;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.6, s), sulfMs[i % 3]);
        slab.position.set(-8.6 + sr2() * 3.2, s * (0.18 + sr2() * 0.15), 5.2 + sr2() * 1.6);
        slab.scale.set(1 + sr2() * 0.5, 0.7 + sr2() * 0.4, 1 + sr2() * 0.4);
        slab.rotation.set((sr2() - 0.5) * 0.3, sr2() * 6.28, (sr2() - 0.5) * 0.3);
        slab.castShadow = true;
        field.add(slab);
      }
      for (let i = 0; i < 4; i++) {
        const s = 0.14 + sr2() * 0.12;
        const chip = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.6, s), sulfMs[i % 3]);
        chip.position.set(-8.4 + sr2() * 3.0, s * 0.25, 5.4 + sr2() * 1.4);
        chip.rotation.y = sr2() * 6.28;
        field.add(chip);
      }
      R.add(field);
      this.field = field;
      // blue light pool: a soft radial-gradient disc lying on the floor
      // under the fire field, so the ground around the flames glows blue
      // instead of staying flat dark rock. Night only (toggled in update).
      const glowTex2 = ctex("firePoolRicks", 256, 256, (cg) => {
        const gr = cg.createRadialGradient(128, 128, 4, 128, 128, 128);
        gr.addColorStop(0, "rgba(70,110,255,0.55)"); gr.addColorStop(0.5, "rgba(40,70,220,0.22)"); gr.addColorStop(1, "rgba(30,50,200,0)");
        cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
      });
      this.fireGlow = new THREE.Mesh(new THREE.CircleGeometry(1, 32),
        new THREE.MeshBasicMaterial({ map: glowTex2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      this.fireGlow.rotation.x = -Math.PI / 2;
      this.fireGlow.scale.set(7, 5, 1);
      this.fireGlow.position.set(-7, 0.08, 4);
      this.fireGlow.layers.set(NOINK);
      R.add(this.fireGlow);
    }

    // ---- the second fire cluster ("Dallol", shot 6 ONLY): 3 tongues
    // at (10, 0, 2), across the lake from the main field. BATCH2-FIX1:
    // was 1.6-2.8 m tall, so in the S06 wide it read as a tiny smudge and
    // QA said Dallol was not visualised at all. Now 2.2-3.4 m (tallest
    // tongue 3.4 m, still shorter than the 5 m Ijen hero, so the size
    // hierarchy stays honest) + a blue glow pool under the cluster, so the
    // second fire group reads as a second place, not a spark. Hidden in
    // every other shot (update toggles). ----
    {
      const field2 = new THREE.Group();
      const spots2: [number, number, number][] = [[0, 0, 3.4], [0.9, 0.5, 2.2], [-0.8, -0.4, 2.6]];
      spots2.forEach(([dx, dz, h], i) => {
        const fl = mkFlame(h, SEED + 200 + i);
        fl.position.set(10 + dx, 0, 2 + dz);
        field2.add(fl); this.flames2.push(fl);
      });
      field2.visible = false;
      R.add(field2);
      this.field2 = field2;
      const glowTexD = ctex("firePoolDallol", 256, 256, (cg) => {
        const gr = cg.createRadialGradient(128, 128, 4, 128, 128, 128);
        gr.addColorStop(0, "rgba(70,110,255,0.55)"); gr.addColorStop(0.5, "rgba(40,70,220,0.22)"); gr.addColorStop(1, "rgba(30,50,200,0)");
        cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
      });
      this.dallolGlow = new THREE.Mesh(new THREE.CircleGeometry(1, 32),
        new THREE.MeshBasicMaterial({ map: glowTexD, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      this.dallolGlow.rotation.x = -Math.PI / 2;
      this.dallolGlow.scale.set(4, 3, 1);
      this.dallolGlow.position.set(10, 0.08, 2);
      this.dallolGlow.layers.set(NOINK);
      this.dallolGlow.visible = false;
      R.add(this.dallolGlow);
    }

    // ---- sulfur slabs at the miner work spot (shot 10 only): yellow blocks
    // the miner breaks with his hammer, at (-5, 0, 6). FIX ROUND 1: old
    // slabs were identical cubes; now squashed/tilted/sunk differently,
    // 2 yellow shades, plus chips. ----
    {
      const slabs = new THREE.Group();
      const sulfM2 = lam("sulfurSlab", () => ({ color: "#E8C83A" }));
      const sulfM2b = lam("sulfurSlab2", () => ({ color: "#D8B828" }));
      const sr3 = rng(SEED + 51);
      for (let i = 0; i < 5; i++) {
        const s = 0.4 + sr3() * 0.25;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.55, s), i % 2 ? sulfM2b : sulfM2);
        slab.position.set(-6.6 + sr3() * 1.0, s * (0.16 + sr3() * 0.12), 5.6 + sr3() * 0.8);
        slab.scale.set(1 + sr3() * 0.45, 0.7 + sr3() * 0.35, 1 + sr3() * 0.4);
        slab.rotation.set((sr3() - 0.5) * 0.3, sr3() * 6.28, (sr3() - 0.5) * 0.3);
        slab.castShadow = true;
        slabs.add(slab);
      }
      slabs.visible = false;
      R.add(slabs); this.slabs = slabs;
    }

    // ---- small blue fire by the Paltuding path (shot 11 ONLY): 3 short
    // tongues at (-3.5, 0, 16), so the carry shot has blue fire glowing
    // in the background instead of an empty black night. Hidden in every
    // other shot (update toggles). ----
    {
      const pf = new THREE.Group();
      const pspots: [number, number, number][] = [[0, 0, 2.0], [0.9, 1.4, 1.3], [-0.9, -0.6, 1.6]];
      pspots.forEach(([dx, dz, h], i) => {
        const fl = mkFlame(h, SEED + 300 + i);
        fl.position.set(-3.5 + dx, 0, 16 + dz);
        pf.add(fl); this.pathFlames.push(fl);
      });
      pf.visible = false;
      R.add(pf); this.pathFire = pf;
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

    // ---- scattered boulders: 16 irregular rocks across the crater floor
    // (FIX ROUND 1: the wide shots were 50-70% empty dark ground with
    // nothing between the fire/lake and the camera). Each boulder differs
    // in size, squash, tilt and shade; kept clear of the fire field,
    // the lake, the path and the miner spots. Three low foreground
    // boulders sit near the south cameras (z 20-28) so S02/S07 have
    // foreground to look over instead of a flat dark floor. ----
    {
      const br2 = rng(SEED + 121);
      const spots: [number, number, number][] = [];
      for (let i = 0; i < 16; i++) {
        let bx = -26 + br2() * 52, bz = -30 + br2() * 58;
        // keep clear of fire (-7,4) r6, lake (0,-16) r18, path |x|<2.5 z 8..42
        if (Math.hypot(bx + 7, bz - 4) < 7) { bx += 10; }
        if (Math.hypot(bx, bz + 16) < 19) { bz += 24; }
        if (Math.abs(bx) < 2.5 && bz > 8 && bz < 42) { bx += 5; }
        spots.push([bx, 0.35 + br2() * 0.9, bz]);
      }
      spots.push([-6, 0.55, 21.5], [5, 0.6, 20.5], [-12, 0.5, 22.5]);
      const boulderMat = new THREE.MeshLambertMaterial({ map: rockVolcanic("boulderRicks"), color: "#D8D0C8" });
      for (let i = 0; i < spots.length; i++) {
        const [bx, by, bz] = spots[i];
        const s = 0.5 + br2() * 0.9;
        const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), boulderMat);
        boulder.position.set(bx, by * 0.5, bz);
        boulder.scale.set(1 + br2() * 0.7, 0.5 + br2() * 0.4, 1 + br2() * 0.6);
        boulder.rotation.set(br2() * 0.8, br2() * 6.28, br2() * 0.8);
        boulder.castShadow = true; boulder.receiveShadow = true;
        R.add(boulder);
      }
    }

    // ---- sulfur smoke: soft round puffs over the fire field (night shots
    // only). FIX ROUND 1: the old smoke was 4 vertical PLANE rectangles
    // (10x3 m, hard straight edges) that read as grey glass walls in S02
    // and S05, with a hard horizontal bottom edge across the flames in S01.
    // Now the puffs are soft radial-gradient SPRITES (no edges at all),
    // each a different size/height/opacity, swaying and bobbing, never
    // drifting cumulatively. ----
    const smokeTex = ctex("smokePuffIjen", 128, 128, (cg) => {
      const gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, "rgba(150,165,195,0.55)"); gr.addColorStop(0.6, "rgba(120,135,170,0.22)"); gr.addColorStop(1, "rgba(100,115,150,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
    });
    const smokeSpots: [number, number, number, number][] = [
      [-7, 2.4, 4, 4.5], [-9.2, 3.2, 5.2, 3.4], [-5.2, 2.8, 3.2, 3.8],
      [-7.4, 4.0, 6.2, 5.2], [-6, 5.2, 4.6, 4.0], [-8.6, 5.6, 3.4, 3.2],
      [-4.6, 4.4, 5.6, 2.8],
    ];
    for (let i = 0; i < smokeSpots.length; i++) {
      const [mx, my, mz, sc] = smokeSpots[i];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(0.9, 0.95, 1.1), transparent: true, opacity: 0.12, depthWrite: false, fog: false }));
      sp.scale.setScalar(sc);
      sp.position.set(mx, my, mz);
      sp.layers.set(NOINK);
      R.add(sp); this.smokePuffs.push(sp); this.smokeBase.push({ x: mx, y: my, z: mz, ph: i * 1.7, sc, op: 0.09 + (i % 3) * 0.03 });
    }

    // ---- lake vapour: thin mist LYING on the lake (dawn shots only).
    // FIX ROUND 1: the old vapour was 3 vertical PLANE rectangles
    // (16x2.5 m) standing on the lake that read as TWO grey glass boxes
    // floating over the water in S07. Now the mist is 4 flat discs lying
    // just above the water surface, so it reads as mist hugging the lake,
    // never as a wall. Same oscillation rule as the smoke. ----
    for (let i = 0; i < 4; i++) {
      const vr = rng(SEED + 110 + i);
      const mp = new THREE.Mesh(new THREE.CircleGeometry(1, 24),
        new THREE.MeshBasicMaterial({ color: "#D8E8E8", transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide }));
      mp.rotation.x = -Math.PI / 2;
      mp.scale.set(7 + vr() * 4, 3 + vr() * 2, 1);
      mp.position.set(-6 + vr() * 12, 0.4 + i * 0.12, -22 + vr() * 12);
      mp.layers.set(NOINK);
      R.add(mp); this.vapourDiscs.push(mp); this.vapourBase.push({ x: mp.position.x, y: mp.position.y, z: mp.position.z, ph: i * 2.1 });
    }

    // ---- sulfur motes: small soft yellow-white motes near the vents,
    // visible in night shots 4 and 10. BATCH2-FIX1 (white squares, PROVEN):
    // the old motes were 60 InstancedMesh BOXES, 0.12 m, MeshBasic #E8DCA8
    // opacity 0.35. In S04 the camera sits 2-4 m from them, so each box read
    // as a ~40-90 px pale square with hard edges, scattered across the whole
    // frame. Ablation PROVED it: hiding the motes removed every square from
    // the local S04 f332 render (bit-identical to the GitHub shot-04). Now
    // the motes are soft radial-gradient SPRITES (same proven pattern as the
    // smoke puffs): no edges at all, 0.08 m, additive, dim and breathing,
    // so they read as glowing sulfur dust, never as pixel squares. ----
    const moteTex = ctex("moteSoftIjen", 64, 64, (cg) => {
      const gr = cg.createRadialGradient(32, 32, 1, 32, 32, 32);
      gr.addColorStop(0, "rgba(232,220,168,0.9)"); gr.addColorStop(0.5, "rgba(232,220,168,0.35)"); gr.addColorStop(1, "rgba(232,220,168,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 64, 64);
    });
    const N_M = 60;
    const mr = rng(SEED + 99);
    for (let i = 0; i < N_M; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: moteTex, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.scale.setScalar(0.08);
      sp.frustumCulled = false; sp.layers.set(NOINK);
      R.add(sp); this.motes.push(sp);
      this.motesBase.push({ x: -9 + mr() * 4, y: 0.2 + mr() * 1.1, z: 2.5 + mr() * 3, ph: mr() * 6.28 });
    }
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
      mat.color.setScalar(night ? 0.55 : 0.95);
      mat.opacity = base.op;
    }
    // Painted ridges swap palette per phase (night/dawn painted panoramas,
    // same geometry). Swapping .map between two existing textures needs no
    // program recompile.
    const rm = this.ridgeMaps[phase];
    (this.ridgeNear.material as THREE.MeshBasicMaterial).map = rm.near;
    (this.ridgeFar.material as THREE.MeshBasicMaterial).map = rm.far;
    // Lake colour per phase (unlit target via LOOK water mid): dark at night,
    // turquoise at dawn. The deep centre stays a darker shade of the same
    // water. Glints read only at dawn, each at its own base opacity.
    untone(K.water.mid, this.lakeMat.color);
    untone(K.water.trough, this.lakeInnerMat.color);
    for (const gl of this.lakeGlints) {
      const base = (gl.userData.base as number) ?? 0.15;
      // BATCH2-FIX1: was base * 0.4 at night, so the lake had almost no
      // sparkle and read as flat black water in the night shots. Now 0.65.
      (gl.material as THREE.MeshBasicMaterial).opacity = night ? base * 0.65 : base;
    }
    // Stars only at night.
    this.stars.visible = night;
    // ---- the blue fire: visible ONLY at night. In dawn shots the flames are
    // invisible (facts: daylight washes them out), so the field hides and the
    // lake takes the shot. Flicker: each tongue breathes in height (seeded
    // noise) and sways, never frozen; the glow pulses with it. ----
    this.field.visible = night;
    this.fireGlow.visible = night;
    this.fireLight.intensity = night ? 90 : 0;
    // BATCH2-FIX1: the lake light lifts the bowl wall + lake surface at
    // night (see the constructor comment for the ablation proof).
    this.lakeLight.intensity = night ? 160 : 0;
    // Painted tongues breathe and sway (flickerFlames, module helper).
    if (night) flickerFlames(this.flames, t);
    // The Dallol cluster shows ONLY in shot 6 (its own light follows it).
    // BATCH2-FIX1: fireLight2 was 30, too dim for the wide S06; now 55, and
    // the blue glow pool under the cluster follows the same toggle.
    this.field2.visible = night && id === 6;
    this.dallolGlow.visible = night && id === 6;
    this.fireLight2.intensity = night && id === 6 ? 55 : 0;
    if (this.field2.visible) flickerFlames(this.flames2, t);
    // The path fire shows ONLY in shot 11, with its own blue light.
    this.pathFire.visible = night && id === 11;
    this.fireLight3.intensity = night && id === 11 ? 25 : 0;
    if (this.pathFire.visible) flickerFlames(this.pathFlames, t);
    // Miner fill light: follows the miner in S10/S11 so he is lit, never
    // a silhouette; off everywhere else.
    if (id === 11) {
      this.minerLight.intensity = 20;
      this.minerLight.position.set(0.5, 2.5, minerZ(f) + 0.5);
    } else if (id === 10) {
      this.minerLight.intensity = 12;
      this.minerLight.position.set(-6, 2.5, 6.5);
    } else {
      this.minerLight.intensity = 0;
    }
    // ---- sulfur smoke (night shots) / lake vapour (dawn shots) ----
    // Soft sprite puffs: sway and bob, opacity breathes, never a wall.
    const smokeOn = night;
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const sp = this.smokePuffs[i], base = this.smokeBase[i];
      sp.visible = smokeOn;
      const x = base.x + Math.sin(t * 0.15 + base.ph) * 2.5;
      sp.position.set(x, base.y + Math.sin(t * 0.4 + base.ph) * 0.35, base.z);
      (sp.material as THREE.SpriteMaterial).opacity = base.op + 0.03 * Math.sin(t * 0.5 + base.ph);
    }
    // Flat mist discs lying on the lake: sway with the water, opacity
    // breathes, never a standing glass box.
    const vapOn = !night;
    for (let i = 0; i < this.vapourDiscs.length; i++) {
      const mp = this.vapourDiscs[i], base = this.vapourBase[i];
      mp.visible = vapOn;
      const x = base.x + Math.sin(t * 0.12 + base.ph) * 3;
      mp.position.set(x, base.y + Math.sin(t * 0.3 + base.ph) * 0.08, base.z);
      (mp.material as THREE.MeshBasicMaterial).opacity = 0.09 + 0.03 * Math.sin(t * 0.4 + base.ph);
    }
    // ---- sulfur motes near the vents (shots 4 and 10 only) ----
    // BATCH2-FIX1: soft sprite motes now, same fall + sway as before,
    // opacity breathing per mote; no hard-edged boxes anywhere.
    const fallH = 1.3;
    const motesOn = id === 4 || id === 10;
    for (let i = 0; i < this.motesBase.length; i++) {
      const sp = this.motes[i], a = this.motesBase[i];
      sp.visible = motesOn;
      const y = fallH - ((t * 0.5 + a.ph) % fallH);
      const x = a.x + Math.sin(t * 0.5 + a.ph) * 1.0;
      sp.position.set(x, Math.max(0.1, y), a.z);
      (sp.material as THREE.SpriteMaterial).opacity = 0.18 + 0.07 * Math.sin(t * 1.3 + a.ph * 2.1);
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
