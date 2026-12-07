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
import { ctex, cloudHD, rng, rockVolcanic, craterWallTex, lakeAcidTex, deepWaterTex, sulfurChunkTex, bambooWeaveTex, pipeGlazeTex, fgRockTex, pathDirtTex, ridgePanorama, flameTongue, groundPainted } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { ijenTune } from "./tune";
import { TONE, CHAR, untone } from "./shade";
import { QuarksSparks } from "./quarks";
import { RapierChunk, CHUNK_SETTLED } from "./rapierChunk";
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
  // FIX 8 (round 2): the first fix-8 proof merged the tongues into one
  // solid blue WALL (width 0.22-0.34h + lean +/-1.1 + big glows = no dark
  // gaps between tongues). Now: width back to 0.20-0.30h, lean +/-0.85
  // (still overlapping, not parallel), glow h*0.45 (was 0.55), core
  // narrower (0.12h) and dimmer (0.75), so dark gaps survive between the
  // tongues and the fire reads as a FIELD of flames, not a wall.
  const wdt = (0.20 + r() * 0.10) * ijenTune.flameWidth;
  // Narrower + dimmer than the first proof: the old outer (0.30h wide, colour
  // up to 1.9) bloomed into straight vertical pillars and the tongues merged
  // into one blue wall. Now ~0.24h wide, blue capped at 1.3 so only the core
  // blooms, opacity 0.85.
  const outer = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(0.35, 0.6, 1.3), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  outer.scale.set(h * wdt, h * 1.12, 1);
  outer.position.y = h * 0.56;
  outer.layers.set(NOINK);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(0.7, 1.0, 2.0), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  core.scale.set(h * 0.12, h * 0.55, 1);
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
  glow.scale.setScalar(h * 0.45);
  glow.position.y = h * 0.15;
  glow.layers.set(NOINK);
  g.add(glow);
  // per-flame lean: each tongue bends a different way, never straight up.
  // Applied as sprite material rotation in update() (sprites always face the
  // camera, so group rotation would not lean the painted tongue on screen).
  // FIX 8: lean range widened 0.55 -> 0.85 (x tune.flameLean), so tongues
  // lean into each other and overlap instead of standing parallel like a
  // fence; the staggered lean is what makes a flame FIELD, not a colonnade.
  // (Round 2: 1.1 merged the field into a solid blue wall; 0.85 keeps
  // dark gaps between the tongues.)
  const lean = (r() - 0.5) * 0.85 * ijenTune.flameLean;
  g.userData = { h, w: wdt, ph: r() * 6.28, glow, outer, core, lean };
  return g;
};

/** Flicker for one flame cluster: each painted tongue breathes in height
 *  (seeded noise), sways around its lean, and its glow pulses. The sprite
 *  base stays on the ground (position.y follows the breathing scale).
 *  FIX 8: width and lean now vary per tongue too (the old flicker only
 *  changed height, so the tongues kept identical widths and read as
 *  parallel columns); and the breathe + glow pulse follow the LIBROSA
 *  beat (beats.ts, every 2nd beat ~0.81 s, strength tune.beatPulseK),
 *  so the fire throbs with the music instead of on a fixed sine. */
const flickerFlames = (list: THREE.Group[], t: number) => {
  const beat = beatPulse(t) * ijenTune.beatPulseK;
  for (const fl of list) {
    const u = fl.userData as { h: number; w: number; ph: number; glow: THREE.Sprite; outer: THREE.Sprite; core: THREE.Sprite; lean: number };
    const breathe = 1 + 0.14 * Math.sin(t * 7 + u.ph) + 0.07 * Math.sin(t * 13 + u.ph * 2.3) + 0.12 * beat;
    const sway = 0.14 * Math.sin(t * 3.2 + u.ph);
    const wob = 1 + 0.10 * Math.sin(t * 5 + u.ph * 1.7);
    u.outer.scale.set(u.h * u.w * wob, u.h * 1.12 * breathe, 1);
    u.outer.position.y = (u.h * 1.12 * breathe) / 2;
    (u.outer.material as THREE.SpriteMaterial).rotation = u.lean + sway;
    u.core.scale.set(u.h * 0.12 * wob, u.h * 0.55 * breathe, 1);
    u.core.position.y = (u.h * 0.55 * breathe) / 2;
    (u.core.material as THREE.SpriteMaterial).rotation = u.lean * 0.7 + sway;
    (u.glow.material as THREE.SpriteMaterial).opacity = 0.35 + 0.15 * Math.sin(t * 9 + u.ph) + 0.25 * beat;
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
  // FIX 8 lights (tune.ts): moonFill (dim blue pool over the crater floor),
  // warmBounce (warm bounce under the fire), wallFill (cool directional
  // from the south, aimed at the crater bowl's OUTER wall: the wall's outer
  // surface faces south-down, away from every other light, so it read as a
  // black void with a hard black rim line across the lake shots).
  private moonFillLight: THREE.PointLight; private warmBounceLight: THREE.PointLight; private wallFillLight: THREE.DirectionalLight;
  // Quarks sparks over the fire field (HYBRID, fix-8): three.quarks supplies
  // sparks only; the tongues stay sprite. Created lazily on first night
  // update (the BatchedRenderer is added to the world root once).
  private quarksSparks: QuarksSparks | null = null;
  // Rapier physics prop (S10 only): one sulfur chunk that falls onto a short
  // tilted slab and rolls ~0.4 m. The slab + chunk meshes live in
  // `rapierProp` (visible only in S10); the simulation lives in RapierChunk.
  private rapierChunk: RapierChunk | null = null;
  private rapierProp: THREE.Group | null = null;
  private rapierChunkMesh: THREE.Mesh | null = null;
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
  // FIX 8: atmospheric haze sprites (fix 1) + big foreground boulders (fix 4).
  private hazeSprites: THREE.Sprite[] = [];
  private hazeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private fgL: THREE.Mesh; private fgR: THREE.Mesh;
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
    this.fireLight3.position.set(2.5, 1.8, 11.5); // FIX 8: follows the moved S11 path fire
    R.add(this.fireLight3);
    this.minerLight = new THREE.PointLight(new THREE.Color(0.55, 0.65, 1.15), 0, 13, 2);
    this.minerLight.position.set(-6, 2.5, 6.5);
    R.add(this.minerLight);
    // FIX 8 (seam diagnosis 2026-12-06, PROVEN by ink/normal buffers +
    // post-pass ablation + OBJECT ablation): the hard black line across
    // S01/S03/S10 is the crater bowl's FAR wall inner surface in darkness:
    // hiding the bowl lifted the band from lum 7-17 to 117-148 (the lake
    // shows through), while hiding the lake / turning the sun shadow off /
    // softening the inner disc changed NOTHING. The far wall faces away
    // from the sun (ndl < 0) and its craterWallTex is dark (albedo ~0.07),
    // so only a strong directional fill lifts it. These three fills fix
    // that and kill the dead-black zones (fix 1) without touching the fire:
    //  - wallFill: a cool directional from the south, so the outer wall
    //    reads as dark blue-grey rock (~lum 45-60) and the rim stops
    //    drawing a black cut. Directional = no distance falloff.
    //  - moonFill: a dim blue point pool high over the south crater floor
    //    (the path area, S02/S11 bottom), so the floor is coloured dark
    //    blue, never black.
    //  - warmBounce: a warm point light just above the fire field, the
    //    warm bounce off the crater floor under the blue fire.
    // Intensities come from tune.ts (Tweakpane-tuned, dev only).
    this.wallFillLight = new THREE.DirectionalLight(new THREE.Color(0.48, 0.54, 0.78), 0);
    this.wallFillLight.position.set(-7, 10, 40);
    this.wallFillLight.target.position.set(0, 0, -16);
    R.add(this.wallFillLight, this.wallFillLight.target);
    this.moonFillLight = new THREE.PointLight(new THREE.Color(0.35, 0.42, 0.66), 0, 80, 2);
    this.moonFillLight.position.set(-7, 14, 26);
    R.add(this.moonFillLight);
    this.warmBounceLight = new THREE.PointLight(new THREE.Color(0.78, 0.54, 0.29), 0, 22, 2);
    this.warmBounceLight.position.set(-7, 1.2, 4);
    R.add(this.warmBounceLight);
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
      // VISUAL FIX 8 ROUND 2: roll halved (was 0.04 factor, max 0.12 rad):
      // with the old hard-edged cloud texture the roll turned the flat
      // bottom into a hard diagonal "glass" edge across the sky. The
      // texture is now feathered on all sides (paint.ts cloudHD), so a
      // small roll only adds variety, never a straight edge.
      m.rotation.z = ((i * 13) % 7 - 3) * 0.02;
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
    M.rock = lam("rockRicks", () => ({ map: rockTex, color: "#C8C0B0" }));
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
    // deep centre: a SOFT radial gradient (deepWaterTex, transparent edge),
    // so the middle reads deeper with NO hard disc edge. The old solid
    // near-black disc drew a black line across the lake (S01/S03): its
    // hard edge between bright water and black disc measured lum 9.
    this.lakeInnerMat = new THREE.MeshLambertMaterial({ map: deepWaterTex(), transparent: true, opacity: 0.9, color: "#FFFFFF" });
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
      new THREE.MeshLambertMaterial({ map: craterWallTex("bowlRicks"), color: "#C8C0B0", side: THREE.DoubleSide }));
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
    // FIX 8: 14 glints (was 10), 4 of them elongated streaks, and they
    // DRIFT slowly + breathe in opacity (update), so the sky/mountain
    // reflection on the water MOVES instead of sitting still like a sticker.
    for (let i = 0; i < 14; i++) {
      const gr = rng(SEED + 90 + i);
      const streak = i >= 10;
      const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 16),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.1, 1.0), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
      gl.rotation.x = -Math.PI / 2; gl.rotation.z = gr() * 6.28;
      gl.scale.set(streak ? 2.5 + gr() * 1.5 : 2.2 + gr() * 2.4, streak ? 0.35 + gr() * 0.15 : 0.5 + gr() * 0.5, 1);
      const gx = -8 + gr() * 16, gz = -24 + gr() * 16;
      gl.position.set(gx, 0.09 + i * 0.005, gz);
      gl.layers.set(NOINK);
      gl.userData = { base: streak ? 0.08 + gr() * 0.04 : 0.10 + gr() * 0.12, bx: gx, bz: gz, ph: gr() * 6.28 };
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
      // ceramic pipes: 6 tilted pipes stuck into the vents, GLAZED (pipe
      // glaze texture: sheen band + soot at the mouth) with ANGLED JOINTS.
      // FIX 8: the old pipes were plain grey-beige single cylinders that
      // read as plastic tubes. Now each pipe is two segments joined at an
      // elbow (~25 deg), so the pipe reads as a jointed ceramic run, and
      // the glaze + soot texture gives it a fired, used surface.
      const pipeGlazeM = new THREE.MeshLambertMaterial({ map: pipeGlazeTex("pipeGlazeIjen"), color: "#D8C8B0" });
      const pr = rng(SEED + 31);
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group();
        const L1 = 0.55 + pr() * 0.35, L2 = 0.45 + pr() * 0.3, bend = 0.35 + pr() * 0.25;
        const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, L1, 10), pipeGlazeM);
        seg1.position.y = L1 / 2; seg1.castShadow = true; g.add(seg1);
        const elbow = new THREE.Group(); elbow.position.y = L1; elbow.rotation.z = bend;
        const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, L2, 10), pipeGlazeM);
        seg2.position.y = L2 / 2; seg2.castShadow = true; elbow.add(seg2); g.add(elbow);
        g.position.set(-8.2 + pr() * 2.4, 0.02, 3.2 + pr() * 1.6);
        g.rotation.set(0.3 + pr() * 0.6, pr() * 6.28, 0.3 + pr() * 0.6);
        field.add(g);
      }
      // yellow sulfur lumps heaped near the vents. FIX 8: the old slabs
      // were flat yellow BOXES (even with 3 shades, a box reads as a box).
      // Now each lump is an irregular DODECAHEDRON with the cracked sulfur
      // texture (yellow variation + dark crack seams + crystal glints), so
      // the sulfur reads as broken mineral lumps, never as cardboard boxes.
      const chunkTex = sulfurChunkTex("sulfurChunkIjen");
      const chunkM = new THREE.MeshLambertMaterial({ map: chunkTex, color: "#F0D84A" });
      const chunkM2 = new THREE.MeshLambertMaterial({ map: chunkTex, color: "#D8B828" });
      const chunkM3 = new THREE.MeshLambertMaterial({ map: chunkTex, color: "#E8C83A" });
      const chunkMs = [chunkM, chunkM2, chunkM3];
      const sr2 = rng(SEED + 41);
      for (let i = 0; i < 9; i++) {
        const s = 0.35 + sr2() * 0.35;
        const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), chunkMs[i % 3]);
        lump.position.set(-8.6 + sr2() * 3.2, s * (0.18 + sr2() * 0.15), 5.2 + sr2() * 1.6);
        lump.scale.set(1 + sr2() * 0.5, 0.7 + sr2() * 0.4, 1 + sr2() * 0.4);
        lump.rotation.set((sr2() - 0.5) * 0.6, sr2() * 6.28, (sr2() - 0.5) * 0.6);
        lump.castShadow = true;
        field.add(lump);
      }
      for (let i = 0; i < 4; i++) {
        const s = 0.14 + sr2() * 0.12;
        const chip = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), chunkMs[i % 3]);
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

    // ---- sulfur lumps at the miner work spot (shot 10 only): cracked
    // irregular lumps the miner breaks with his hammer. FIX 8: (a) the old
    // slabs were flat yellow BOXES (a box reads as a box); now dodecahedron
    // lumps with the cracked sulfur texture; (b) the old cluster sat UNDER
    // the miner's feet (-6.6..-5.6, 5.6..6.4, miner at (-6, 0, 6.5)), so he
    // stood ON TOP of the yellow boxes in the still. Now the cluster sits
    // BESIDE him (x -3.8..-2.2, within hammer reach, east of his feet), and
    // only two small flat chips lie near his boots: his feet stand on
    // textured ground, never on a yellow box. ----
    {
      const slabs = new THREE.Group();
      const chunkTex10 = sulfurChunkTex("sulfurChunkS10");
      const cM = new THREE.MeshLambertMaterial({ map: chunkTex10, color: "#F0D84A" });
      const cM2 = new THREE.MeshLambertMaterial({ map: chunkTex10, color: "#D8B828" });
      const sr3 = rng(SEED + 51);
      for (let i = 0; i < 5; i++) {
        const s = 0.4 + sr3() * 0.25;
        const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 2 ? cM2 : cM);
        lump.position.set(-7.6 + sr3() * 1.2, s * (0.16 + sr3() * 0.12), 5.4 + sr3() * 1.6);
        lump.scale.set(1 + sr3() * 0.45, 0.7 + sr3() * 0.35, 1 + sr3() * 0.4);
        lump.rotation.set((sr3() - 0.5) * 0.6, sr3() * 6.28, (sr3() - 0.5) * 0.6);
        lump.castShadow = true;
        slabs.add(lump);
      }
      for (const [cx, cz] of [[-6.3, 6.8], [-5.7, 6.9]] as const) { // flat chips at his boots (proj: x 39%/64%, y ~80%), not under them
        const chip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), cM);
        chip.position.set(cx, 0.05, cz); chip.scale.set(1.4, 0.45, 1.2); chip.rotation.y = sr3() * 6.28;
        slabs.add(chip);
      }
      slabs.visible = false;
      R.add(slabs); this.slabs = slabs;
    }
    // ---- Rapier physics prop (S10 only): a short tilted slab + one sulfur
    // chunk that falls on it and rolls ~0.4 m (see rapierChunk.ts). The slab
    // is a visible rock slab (same pose as the fixed collider); the chunk's
    // pose comes from the simulation in update(), or from CHUNK_SETTLED
    // when the WASM is not ready. Visible only in S10, like the slabs.
    {
      const prop = new THREE.Group();
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.15, 0.6),
        new THREE.MeshLambertMaterial({ map: rockVolcanic("rapierSlab"), color: "#8A8078" }),
      );
      slab.position.set(-5.2, 0.35, 5.6);
      slab.rotation.z = 0.26;
      slab.castShadow = true; slab.receiveShadow = true;
      prop.add(slab);
      const chunk = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.35, 0),
        new THREE.MeshLambertMaterial({ map: sulfurChunkTex("sulfurChunkRapier"), color: "#F0D84A" }),
      );
      chunk.position.set(CHUNK_SETTLED.x, CHUNK_SETTLED.y, CHUNK_SETTLED.z);
      chunk.rotation.set(CHUNK_SETTLED.rx, CHUNK_SETTLED.ry, CHUNK_SETTLED.rz);
      chunk.castShadow = true;
      prop.add(chunk);
      this.rapierChunkMesh = chunk;
      prop.visible = false;
      R.add(prop); this.rapierProp = prop;
    }

    // ---- small blue fire by the Paltuding path (shot 11 ONLY): 3 short
    // tongues at (2.5, 0, 11.5), so the carry shot has blue fire glowing
    // in the left background instead of an empty black night. Hidden in
    // every other shot (update toggles). FIX 8: was (-3.5, 0, 16), which
    // is out of frame in the new static wide S11 camera (west of the path
    // looking east); (2.5, 11.5) sits in the left background of that
    // framing, east of the path. ----
    {
      const pf = new THREE.Group();
      const pspots: [number, number, number][] = [[0, 0, 2.0], [0.9, 1.4, 1.3], [-0.9, -0.6, 1.6]];
      pspots.forEach(([dx, dz, h], i) => {
        const fl = mkFlame(h, SEED + 300 + i);
        fl.position.set(2.5 + dx, 0, 11.5 + dz);
        pf.add(fl); this.pathFlames.push(fl);
      });
      pf.visible = false;
      R.add(pf); this.pathFire = pf;
    }

    // ---- miner baskets on the ground (shot 12 only): two WOVEN bamboo
    // baskets with yellow sulfur lumps heaped on top, beside the miner at
    // the rim (1.6, 0, 34). FIX 8: the old "baskets" were flat CARDBOARD
    // boxes (0.5 m cubes) with a smooth yellow dome on top. Now real basket
    // shapes: tapered cylinders with the bamboo weave texture + a rim ring,
    // filled with irregular sulfur lumps, so they read as woven baskets,
    // never as boxes. ----
    {
      const bk = new THREE.Group();
      const weaveM = new THREE.MeshLambertMaterial({ map: bambooWeaveTex("bambooS12"), color: "#C89A5A" });
      const chunkTex12 = sulfurChunkTex("sulfurChunkS12");
      const sulfM3 = new THREE.MeshLambertMaterial({ map: chunkTex12, color: "#E8C83A" });
      for (const bx of [-0.1, 0.35]) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.24, 0.42, 12), weaveM);
        b.position.set(bx, 0.21, 34.8); b.castShadow = true; bk.add(b);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.03, 8, 16), weaveM);
        rim.rotation.x = Math.PI / 2; rim.position.set(bx, 0.42, 34.8); bk.add(rim);
        const lr = rng(SEED + 200 + Math.round(bx * 100));
        for (let i = 0; i < 3; i++) {
          const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 + lr() * 0.05, 0), sulfM3);
          lump.position.set(bx + (lr() - 0.5) * 0.28, 0.44 + lr() * 0.05, 34.8 + (lr() - 0.5) * 0.28);
          lump.rotation.set(lr() * 3, lr() * 6.28, lr() * 3); bk.add(lump);
        }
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
    // FIX 8 (round 2): the old discs were 14-22 m wide and 6-10 m deep, so
    // viewed from the south at a grazing angle one read as a flat WHITE
    // SLASH painted on the ground in S07 (y~1500). Now smaller, rounder
    // (8-12 x 6-9 m) and fainter (0.06), so they read as soft mist patches.
    for (let i = 0; i < 4; i++) {
      const vr = rng(SEED + 110 + i);
      const mp = new THREE.Mesh(new THREE.CircleGeometry(1, 24),
        new THREE.MeshBasicMaterial({ color: "#C8D8D8", transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }));
      mp.rotation.x = -Math.PI / 2;
      mp.scale.set(4 + vr() * 2, 3 + vr() * 1.5, 1);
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

    // ---- atmospheric haze (FIX 8, fix 1): big soft sprites lying in the
    // dark zones (S02 bottom, S04/S08 tops, S06 bottom, S09 top/bottom,
    // S11 middle), so no zone stays a dead-black flat. Same soft radial
    // gradient pattern as the smoke puffs: no edges, ever. Coloured dark
    // blue at night / warm dawn purple at dawn (update sets the colour),
    // opacity 0.10-0.16 x tune.hazeK. They sit in world space, low over
    // the crater floor and the lake's far side, and drift almost not at
    // all (they are atmosphere, not smoke). ----
    const hazeTex = ctex("hazeIjen", 128, 128, (cg) => {
      const gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(0.6, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
    });
    const hazeSpots: [number, number, number, number, number][] = [
      [0, 3, 22, 30, 0.14], [-14, 4, -6, 26, 0.12], [12, 4, -8, 26, 0.12],
      [0, 5, -30, 30, 0.13], [-7, 7, 10, 24, 0.10], [16, 3, 18, 22, 0.11], [-18, 3, 14, 22, 0.11],
    ];
    for (let i = 0; i < hazeSpots.length; i++) {
      const [hx, hy, hz, sc, op] = hazeSpots[i];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, color: new THREE.Color(0.16, 0.22, 0.40), transparent: true, opacity: op, depthWrite: false, fog: false }));
      sp.scale.setScalar(sc);
      sp.position.set(hx, hy, hz);
      sp.layers.set(NOINK);
      R.add(sp); this.hazeSprites.push(sp); this.hazeBase.push({ x: hx, y: hy, z: hz, ph: i * 1.9, sc, op });
    }

    // ---- big foreground boulders (FIX 8, fix 4): one huge dark rock per
    // shot, placed camera-relative in update() (6 m ahead, low, at a bottom
    // corner), so every shot has a foreground layer framing the scene. The
    // rock is DARK but not black (fgRockTex: deep blue-brown, faint warm
    // speckles, one soft top-light catch), low detail, soft edges. Two
    // meshes (left + right); update() shows the side that fits the shot
    // and hides the other, so the rock never covers the character or the
    // subtitle word (subtitle sits at ~72% height; the rock top stays
    // below ~83%). ----
    const fgMat = new THREE.MeshLambertMaterial({ map: fgRockTex("fgRockIjen"), color: "#B0A8B8" });
    this.fgL = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 0), fgMat);
    this.fgR = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 0), fgMat);
    for (const fg of [this.fgL, this.fgR]) {
      fg.castShadow = true; fg.receiveShadow = true; fg.layers.set(NOINK);
      fg.visible = false; R.add(fg);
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
    // VISUAL FIX 8 ROUND 2 (night regrade): the twoTone multipliers from
    // tune.ts. Night only: dawn keeps its own LIGHTS.dawn values exactly.
    const litK = night ? ijenTune.nightLitK : 1, shadeK = night ? ijenTune.nightShadeK : 1;
    TONE.uLitCol.value.set(...L.lit).multiplyScalar(litK);
    TONE.uShadeCol.value.set(...L.shade).multiplyScalar(shadeK);
    TONE.uShadeLift.value.set(...L.lift).multiplyScalar(shadeK);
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
    // turquoise at dawn. The deep centre is now a gradient map with a white
    // material colour, so it is NOT re-tinted per phase (a dark trough tint
    // would double-darken the map back to a black plate).
    untone(K.water.mid, this.lakeMat.color);
    for (const gl of this.lakeGlints) {
      const base = (gl.userData.base as number) ?? 0.15;
      // BATCH2-FIX1: was base * 0.4 at night, so the lake had almost no
      // sparkle and read as flat black water in the night shots. Now 0.65.
      // FIX 8: the reflection MOVES: each glint drifts slowly across the
      // water and breathes in opacity, so the lake reads as water with a
      // live sky reflection, not a printed texture.
      const ph = (gl.userData.ph as number) ?? 0;
      const bx = (gl.userData.bx as number) ?? gl.position.x;
      const bz = (gl.userData.bz as number) ?? gl.position.z;
      gl.position.x = bx + Math.sin(t * 0.10 + ph) * 0.8;
      gl.position.z = bz + Math.cos(t * 0.08 + ph) * 0.6;
      (gl.material as THREE.MeshBasicMaterial).opacity = (night ? base * 0.65 : base) * (0.75 + 0.25 * Math.sin(t * 0.6 + ph));
    }
    // Stars only at night.
    this.stars.visible = night;
    // ---- the blue fire: visible ONLY at night. In dawn shots the flames are
    // invisible (facts: daylight washes them out), so the field hides and the
    // lake takes the shot. Flicker: each tongue breathes in height (seeded
    // noise) and sways, never frozen; the glow pulses with it. ----
    this.field.visible = night;
    this.fireGlow.visible = night;
    // Quarks sparks (HYBRID, fix-8): bright dots rising from the fire field,
    // deterministic (rebuilt from the shot start, fixed dt 1/30, seeded).
    // The sprite tongues stay; quarks does what particles do best.
    if (night) {
      if (!this.quarksSparks) this.quarksSparks = new QuarksSparks(this.root);
      this.quarksSparks.setVisible(true);
      this.quarksSparks.update(f, s.a, -7, 4);
    } else if (this.quarksSparks) {
      this.quarksSparks.setVisible(false);
    }
    this.fireLight.intensity = night ? 90 : 0;
    // BATCH2-FIX1: the lake light lifts the bowl wall + lake surface at
    // night (see the constructor comment for the ablation proof).
    this.lakeLight.intensity = night ? 160 : 0;
    // FIX 8 fills (tune.ts): the wall fill stays on at dawn too (dimmer:
    // the dawn sun is up, but the outer wall still faces away from it);
    // the moon fill and warm bounce are night-only (daylight replaces them).
    this.wallFillLight.intensity = night ? ijenTune.wallFillI : ijenTune.wallFillI * 0.45;
    this.moonFillLight.intensity = night ? ijenTune.moonFillI : 0;
    this.warmBounceLight.intensity = night ? ijenTune.warmBounceI : 0;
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
    // ---- atmospheric haze (FIX 8, fix 1): coloured dark blue at night /
    // warm dawn purple at dawn, opacity x tune.hazeK, slow drift. The haze
    // sprites sit in the dark zones, so no zone stays a dead-black flat.
    const hazeCol = night ? new THREE.Color(0.16, 0.22, 0.40) : new THREE.Color(0.55, 0.42, 0.48);
    for (let i = 0; i < this.hazeSprites.length; i++) {
      const sp = this.hazeSprites[i], base = this.hazeBase[i];
      (sp.material as THREE.SpriteMaterial).color.copy(hazeCol);
      (sp.material as THREE.SpriteMaterial).opacity = base.op * ijenTune.hazeK * (night ? 1 : 1.0) * (0.9 + 0.1 * Math.sin(t * 0.2 + base.ph));
      sp.position.set(base.x + Math.sin(t * 0.05 + base.ph) * 1.5, base.y, base.z);
    }
    // ---- big foreground boulder (FIX 8, fix 4): one per shot, placed
    // camera-relative: ~2.5x camera height ahead, low, at a bottom corner,
    // so only its top cap rises into the bottom ~15-20% of the frame.
    // The rock is buried to y -0.9 (only the top ~1.6 m shows above the
    // ground), so it reads as a boulder the camera looks over. Side per
    // shot: opposite the main subject (S10 miner is screen-left, so the
    // rock goes right; S11 miner walks the centre, rock left). S12 uses a
    // smaller rock so it stays below the end-card figures' feet. The
    // subtitle word (~72% height, centred) and the character are never
    // under the rock: it sits at a bottom corner, top edge ~83-90%.
    const fgSide: Record<number, "L" | "R"> = { 1: "R", 2: "L", 3: "R", 4: "L", 5: "R", 6: "L", 7: "R", 8: "L", 9: "R", 10: "R", 11: "L", 12: "L" };
    const fgDist = THREE.MathUtils.clamp(2.5 * cam.position.y, 3.5, 6.5);
    const fgFwd = V(0, 0, -1).applyQuaternion(cam.quaternion); fgFwd.y = 0; fgFwd.normalize();
    const fgRgt = V(1, 0, 0).applyQuaternion(cam.quaternion); fgRgt.y = 0; fgRgt.normalize();
    const fgSideSel = fgSide[id] ?? "R";
    const fgPos = cam.position.clone().addScaledVector(fgFwd, fgDist).addScaledVector(fgRgt, fgSideSel === "R" ? fgDist * 0.17 : -fgDist * 0.17);
    fgPos.y = -0.9;
    const fgMesh = fgSideSel === "R" ? this.fgR : this.fgL;
    const fgHide = fgSideSel === "R" ? this.fgL : this.fgR;
    // No foreground rock during the S10 face close-up (f >= 1330): the
    // close-up camera is 2.4 m from the miner's face, and a rock 4 m ahead
    // would sit behind his shoulders as a dark blob in the close-up.
    const fgOff = id === 10 && f >= 1330;
    fgMesh.visible = !fgOff; fgHide.visible = false;
    fgMesh.position.copy(fgPos);
    // FIX 8 (round 2): squash vertically (a dodecahedron at full height
    // read as a flat black slab with a hard straight top edge); a squashed
    // dome reads as a boulder the camera looks over.
    fgMesh.scale.set(id === 12 ? 0.85 : 1.15, id === 12 ? 0.6 : 0.8, id === 12 ? 0.85 : 1.15);
    fgMesh.rotation.set(0.3, id * 1.1, 0.15);
    // ---- shot-only props ----
    this.slabs.visible = id === 10;
    // Rapier chunk (S10 only): fixed-step pose from the simulation, or the
    // static settled pose when the WASM is not ready. The pose is a pure
    // function of the local frame (reset + step exactly localFrame times).
    if (this.rapierProp) this.rapierProp.visible = id === 10;
    if (id === 10 && this.rapierChunkMesh) {
      if (!this.rapierChunk) this.rapierChunk = new RapierChunk();
      const pose = this.rapierChunk.pose(f - s.a);
      if (pose) {
        this.rapierChunkMesh.position.set(pose.x, pose.y, pose.z);
        this.rapierChunkMesh.quaternion.set(pose.rx, pose.ry, pose.rz, pose.rw);
      } else {
        this.rapierChunkMesh.position.set(CHUNK_SETTLED.x, CHUNK_SETTLED.y, CHUNK_SETTLED.z);
        this.rapierChunkMesh.rotation.set(CHUNK_SETTLED.rx, CHUNK_SETTLED.ry, CHUNK_SETTLED.rz);
      }
    }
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
