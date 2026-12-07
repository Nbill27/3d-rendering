// The Trulek Jawa coastal marsh as one three.js scene: shallow blue-green
// water, mud flats, reed beds, delta channels, a treeline panorama,
// tambak pond grids, farmland rows, a boat, an empty nest, a yellow
// excavator on cleared land (B08), thatched huts (B09) and a sunset sun
// path on the water (B11/B12). All from code (boxGeometry, cones,
// cylinders, canvas-painted textures). NO GLB props anywhere. update(id, f,
// camera) poses everything for shot `id` at frame f (pure function of id
// + f). 12-shot board 2026-12-07 (story.ts): the old 19-shot props (museum
// drawer, PUNAH document, researchers, hunter, feather) are gone; the
// fire code stays but has no shot (smokeOn is false).
// Deterministic seeded layout (seed 20261207 from story.ts). Reeds sway
// gently, water ripples drift, the boat bobs. The bird character is staged
// by cast.ts (stage()), never built here.
// Fixed landmarks (story.ts): bird anchor (0, 0, 0), reed bed (10, 0, 2),
// boat (12, 0, 6), nest (-8, 0, -4), excavator (14, 0, -6),
// huts (-8..-12, 0, -19..-22), tambak (18..45, 0, -8..15),
// farmland (-20, 0, -20), delta channels z -10..-25.
import * as THREE from "three";
import { V, lam } from "./build";
import { ctex, cloudHD, rng, marshWaterTex, crackedMudTex, reedTex, treelinePanorama, TreelinePal, nestTex, skyReflectTex, softRingTex, floodWaterTex } from "./paint";
import { LIGHTS, LOOK, LightPreset, Phase } from "./lights";
import { beatPulse } from "./beats";
import { ijenTune } from "./tune";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, FLY_BODY, stage } from "./cast";
import { FPS, SHOTS, camAt, SEED, birdPos, foragePhase } from "./story";

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

/** jittered disc: a circle whose rim wobbles, so no shoreline is a perfect circle */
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

// One shared reed blade: a 5-sided tapered stalk, base at local y 0,
// unit height (mesh.scale.y sets the real height). The reedTex wraps
// around it, so the stalk reads as painted reeds, never as a plain cone.
const BLADE_GEO = (() => {
  const g = new THREE.CylinderGeometry(0.015, 0.055, 1, 5);
  g.translate(0, 0.5, 0);
  return g;
})();

/** one reed clump: n blades in a seeded disc, heights around hBase,
 *  each leaning its own way. Returns the group; world.ts sways it. */
const mkReedClump = (x: number, z: number, n: number, hBase: number, seed: number, mat: THREE.Material) => {
  const g = new THREE.Group();
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, rad = r() * 0.45;
    const h = hBase * (0.7 + r() * 0.6);
    const blade = new THREE.Mesh(BLADE_GEO, mat);
    blade.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
    blade.scale.set(1 + r() * 0.6, h, 1 + r() * 0.6);
    blade.rotation.set((r() - 0.5) * 0.22, r() * 6.28, (r() - 0.5) * 0.22);
    blade.castShadow = true;
    g.add(blade);
  }
  g.position.set(x, 0, z);
  return g;
};

type Mats = Record<string, THREE.Material>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private flyActors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  // Ricks fix item 3: a rim/back light, so the black bird head and the reed
  // edges separate from the dark treeline. Ricks fix item 6: a flickering
  // orange point light at the hero fire, so the fire spills onto the mud.
  private rim: THREE.DirectionalLight; private fireLight: THREE.PointLight;
  // Ricks fix item 12: one volumetric light shaft over the fire (S12).
  private shaft: THREE.Sprite;
  // Ricks fix item 13: a big soft cloud shadow drifting across the marsh,
  // so every wide shot has one clearly moving background element.
  private cloudShadow: THREE.Mesh;
  // Ricks fix item 15: a second, smaller boat near the delta.
  private boat2: THREE.Group;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c8b8a8", 35, 450);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Phase, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private cloudBase: { x: number; y: number; z: number; w: number; h: number; op: number }[] = [];
  private waterMat: THREE.MeshLambertMaterial;
  private waterTex: THREE.Texture;
  private skyReflect: THREE.Mesh;
  // Batch 6 fix 2026-12-07: the foreground FLOOD plane (a real water
  // surface at y 0.06 over the near field, x -30..30, z -3..30) with
  // the painted floodWaterTex mirror, plus real 3D tree masses and a
  // geometry mountain ridge. These replace the two failed approaches
  // (the skyReflect gradient plane and the treeline ampY repaint).
  // The flood plane is gated per shot in update() (failing low-camera
  // shots only: B01/B05/B06/B07/B12), so the passing controls keep
  // their exact look.
  private floodPlane: THREE.Mesh;
  private floodMat: THREE.MeshBasicMaterial;
  private treeCanopyMat: THREE.MeshLambertMaterial;
  private treeTrunkMat: THREE.MeshLambertMaterial;
  private ridgeMat: THREE.MeshBasicMaterial;
  // Batch 5 fix 2026-12-07: the MAIN mud disc (centre (0,-1), r 9.5),
  // stored so update() can scale it per shot: 0.55 in the wide water
  // shots (B01, B05, B06, B07, B12) so the wetland reads as water with
  // reeds, 1.0 everywhere else (B02/B04 walk on it, B03/B08/B09/B11 keep
  // their framing). The disc is the single biggest board-look gap: it
  // covered the lower 40-60 percent of nearly every shot as orange mud.
  private mudMain: THREE.Mesh;
  private pondMat: THREE.MeshLambertMaterial;
  private channelMat: THREE.MeshLambertMaterial;
  private waterGlints: THREE.Mesh[] = [];
  private rippleRing: THREE.Mesh; private boatRing: THREE.Mesh; private legRing: THREE.Mesh;
  private reedClumps: { g: THREE.Group; ph: number }[] = [];
  private reedMat: THREE.MeshLambertMaterial;
  private treelineNear: THREE.Mesh;
  private treelineFar: THREE.Mesh;
  private treelineMaps: Record<Phase, { near: THREE.Texture; far: THREE.Texture }>;
  private smokePuffs: THREE.Sprite[] = [];
  private smokeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number; rp: number }[] = [];
  private fireGlow: THREE.Sprite[] = [];
  private fireBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private flames: THREE.Sprite[] = [];
  private flameBase: { x: number; y: number; z: number; ph: number; sc: number }[] = [];
  private charPatches: THREE.Mesh[] = [];
  private fireSpill: THREE.Mesh[] = [];
  private motes: THREE.Sprite[] = [];
  private motesBase: { x: number; y: number; z: number; ph: number }[] = [];
  private vapourDiscs: THREE.Mesh[] = [];
  private vapourBase: { x: number; y: number; z: number; ph: number }[] = [];
  private hazeSprites: THREE.Sprite[] = [];
  private hazeBase: { x: number; y: number; z: number; ph: number; sc: number; op: number }[] = [];
  private fgL: THREE.Group; private fgR: THREE.Group;
  // Batch 9 fix 2026-12-07 (wowo 16:47-48: the fg reeds FOLLOWED the
  // camera in the B01/B04/B12 motion clips, because the clump position
  // was recomputed every frame from the live camera; the left clump
  // stayed glued to the same screen spot through the B01 push-in). The
  // reeds are now WORLD-LOCKED: the position is computed ONCE per shot
  // from the shot's MID-frame camera and frozen (fgFrozenPos) for the
  // whole shot, so the camera moves past the reeds with real parallax.
  // The mid frame is the frame every scored still is rendered at (still
  // frame = shot mid), so the stills are pixel-identical; only the
  // POSITION freezes, the per-shot side, scale and sway stay live.
  private fgFrozenId = -1;
  private fgFrozenPos = new THREE.Vector3();
  private s07R: THREE.Group; private s07L: THREE.Group;
  // B05v2 reed clumps (wowo 2026-12-07 15:08): the bird forages
  // half-hidden in the reeds. b05ReedsL frames the TAIL side at the
  // bird's depth (blades cross the tail and the body's left edge, never
  // the head/eye); b05ReedsBack adds a background layer behind the bird
  // on the same side. The head side stays clear: the B05 camera's narrow
  // horizontal half-fov (~14 degrees) leaves no room for right-side
  // reeds without crossing the head (projection-verified, proj script).
  private b05ReedsL: THREE.Group; private b05ReedsBack: THREE.Group;
  // B12 foreground fill (wowo 2026-12-07 15:31, "B12 isi depannya"):
  // three foreground reed clumps + two near-field channel discs, visible
  // ONLY in B12 (gated in update()). They fill the flat olive wash of
  // the pull-out foreground with real geometry, so the lower frame reads
  // as layered marsh water, not an empty wash. Positions are
  // projection-verified at f1650 (proj_trulekjawa.py): A left foreground,
  // B right foreground, C tall centre (its base stays above the subtitle
  // word band), channels as dark strips across the lower frame.
  private b12ReedsA: THREE.Group; private b12ReedsB: THREE.Group; private b12ReedsC: THREE.Group;
  private b12ChanL: THREE.Mesh; private b12ChanR: THREE.Mesh;
  private boat: THREE.Group;
  private excavator: THREE.Group;
  private huts: THREE.Group;
  private sunPath: THREE.Mesh;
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
    const discTex = () => ctex("sunDiscMarsh", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloMarsh", 256, 256, (g) => {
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
    // Ricks fix item 3: rim light from behind the subject (opposite the
    // camera, above), catching the edges of the bird, the reeds and the
    // mud ridges so they separate from the dark background. Intensity and
    // colour are set per phase in update().
    this.rim = new THREE.DirectionalLight("#ffd8b0", 0);
    // Ricks fix item 6: the fire's point light (intensity is candela in
    // three 0.169; 120 with decay 2 lights the mud 5-15 m out). Flickers
    // in update(), S12 only.
    this.fireLight = new THREE.PointLight("#ff8030", 0, 45, 2);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.rim, this.rim.target, this.fireLight);
    this.cloudMaps = {
      dawn: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dawn.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
      grey: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.grey.cloud)),
    };
    // Clouds: 16 ragged planes, each a different width/height/opacity/roll,
    // so the sky reads as ragged cloud, not a row of matching blobs.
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

    // ---- THE WATER: one big shallow plane (y 0) over the whole marsh,
    // painted green-brown with ripples and sky streaks. The mud flats,
    // tambak slab and farm slab rise just above it (y 0.03-0.06). ----
    this.waterTex = marshWaterTex("marshWaterBig");
    this.waterTex.wrapS = this.waterTex.wrapT = THREE.RepeatWrapping; this.waterTex.repeat.set(8, 8);
    // Batch 5 fix 2026-12-07: water #4a7a62 -> #42705a (deeper, less
    // pale), so the open water reads as a blue-green wetland, not a
    // flat pale slab. The channel colour is deepened the same way below.
    this.waterMat = new THREE.MeshLambertMaterial({ map: this.waterTex, color: "#42705a" });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), this.waterMat);
    water.rotation.x = -Math.PI / 2; water.position.y = 0; water.receiveShadow = true;
    R.add(water);
    // ---- SKY REFLECTION on the water (batch 4 fix): the water was a flat
    // slab with no sky reflection anywhere. This plane sits just above
    // the water (y 0.008, below the mud discs at y 0.045, the channels at
    // y 0.02 and the ponds at y 0.05, so the mud, channels and ponds hide
    // it where they sit) and carries a gradient texture that is pale sky
    // colour at the far end (z -40, alpha ~0.5) and transparent at the
    // near end (z +20), so the water reads as reflective toward the
    // horizon and dark in the foreground. The colour is set per phase
    // from the sky horizon colour in update() (dawn warm, day pale blue,
    // dusk orange, grey grey-blue). Hidden in B10 (the photo card).
    const skyRefTex = skyReflectTex("skyReflect");
    this.skyReflect = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 60),
      new THREE.MeshBasicMaterial({ map: skyRefTex, color: "#e8b890", transparent: true, opacity: 0.55, depthWrite: false }));
    this.skyReflect.rotation.x = -Math.PI / 2;
    this.skyReflect.position.set(0, 0.008, -10);
    this.skyReflect.layers.set(NOINK);
    R.add(this.skyReflect);
    // ---- FOREGROUND FLOOD PLANE (batch 6 fix 2026-12-07, NEW approach):
    // a real water surface at y 0.06 over the near field (x -30..30,
    // z -3..30) with the painted floodWaterTex mirror (sky-reflection
    // gradient + ripples + tree-reflection smears). The two failed
    // approaches were the smooth gradient plane above (it hid the
    // ripple texture and read as a flat pale slab) and shrinking the mud
    // disc (it only helped where the camera looks DOWN). This plane sits
    // ABOVE the mud disc (y 0.045), so a low camera looking ACROSS the
    // marsh sees reflective water in the lower frame, with the mud disc
    // reduced to an island strip (z -6.2..-3). The bird in B01/B05/B07
    // wades in it (feet 6 cm under, a wading bird). Gated per shot in
    // update(): B01/B05/B06/B07/B12 only, so the passing controls keep
    // their exact ground. The texture fades to transparent at the edges,
    // so the plane has no rectangular boundary. Render order 1: it
    // draws after the opaque mud/water, before the additive ripple ring.
    this.floodMat = new THREE.MeshBasicMaterial({ map: floodWaterTex("floodWater"), transparent: true, opacity: 0.92, depthWrite: false });
    this.floodPlane = new THREE.Mesh(new THREE.PlaneGeometry(60, 33), this.floodMat);
    this.floodPlane.rotation.x = -Math.PI / 2;
    this.floodPlane.position.set(0, 0.06, 13.5);
    this.floodPlane.renderOrder = 1;
    this.floodPlane.layers.set(NOINK);
    R.add(this.floodPlane);
    // water glints: small scattered round patches, drifting slowly,
    // so the sky reflection on the water MOVES instead of sitting still.
    // Ricks fix item 9: the four long "streak" glints (i >= 8) read as
    // white diagonal bands across the mud in S12/S14/S16/S17/S18, so they
    // are GONE. Fix round 2: the remaining 8 were STILL ellipses
    // (scale 2.0-4.0 x 0.5-1.0, random rotation), so they still read as
    // long diagonal white bands. Now they are truly round, small and dim,
    // confined to the far open water (z -30..-16), never over the mud.
    for (let i = 0; i < 8; i++) {
      const gr = rng(SEED + 90 + i);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 16),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.0, 0.8), transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
      gl.rotation.x = -Math.PI / 2;
      const gs = 0.6 + gr() * 0.6;
      gl.scale.set(gs, gs, 1);
      const gx = -24 + gr() * 48, gz = -30 + gr() * 14;
      gl.position.set(gx, 0.02 + i * 0.002, gz);
      gl.layers.set(NOINK);
      gl.userData = { base: 0.05 + gr() * 0.05, bx: gx, bz: gz, ph: gr() * 6.28 };
      this.waterGlints.push(gl); R.add(gl);
    }
    // ripple ring around the bird's legs: follows birdZ(f) in update, so
    // the wade in S05 has live water around the legs. A second slow ring
    // sits under the boat. Batch 5 fix 2026-12-07: the ring was a hard-
    // edged RingGeometry (0.28-0.42, opacity 0.16+0.08*beat, additive)
    // that read as a FLAT WHITE ELLIPSE on the mud in the batch 4 still
    // (B05, 6.25 percent bright share). It is now a PlaneGeometry with
    // the softRingTex radial-gradient ring texture (alpha 0 at the inner
    // and outer edges, peaking mid-band), so the ring fades softly into
    // the water instead of drawing a hard white edge.
    const ringMat = new THREE.MeshBasicMaterial({ map: softRingTex("softRing"), color: "#d8f0e0", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.rippleRing = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), ringMat);
    this.rippleRing.rotation.x = -Math.PI / 2; this.rippleRing.position.set(0, 0.055, 0.4); this.rippleRing.layers.set(NOINK);
    R.add(this.rippleRing);
    // Second ripple ring (B05v2, wowo 2026-12-07 15:08): the bird WADES
    // in the flood water, so its feet sit 6 cm under the flood surface
    // and the legs read as cut off in mid-air without a waterline cue.
    // This ring sits at the LEGS (bird anchor (0, 0, 0.5)) in B05 only,
    // so the legs read as standing IN the water. Same soft radial ring
    // texture, own material, renderOrder 2 so it draws OVER the flood
    // plane (renderOrder 1); the batch 6 beak ring was invisible in the
    // still because it drew UNDER the 92%-opaque flood.
    const legRingMat = new THREE.MeshBasicMaterial({ map: softRingTex("softRingLegs"), color: "#d8f0e0", transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.legRing = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), legRingMat);
    this.legRing.rotation.x = -Math.PI / 2; this.legRing.position.set(0, 0.065, 0.5); this.legRing.renderOrder = 2; this.legRing.layers.set(NOINK);
    R.add(this.legRing);
    this.boatRing = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.7, 32),
      new THREE.MeshBasicMaterial({ color: "#d8f0e0", transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.boatRing.rotation.x = -Math.PI / 2; this.boatRing.position.set(12, 0.055, 6); this.boatRing.layers.set(NOINK);
    R.add(this.boatRing);

    // ---- MUD: one big cracked-earth flat under the bird anchor, the nest
    // and the S12/S17 cracked ground (centre (0, -1), r 9.5), plus small
    // discs at the drawer, the S10 reed bed and the hunter spot. All at
    // y 0.045-0.06, just above the water, so they read as dry mud islands.
    // The tambak and farm sit on their own raised mud slabs below. ----
    const mudTex = crackedMudTex("crackedMud");
    mudTex.wrapS = mudTex.wrapT = THREE.RepeatWrapping; mudTex.repeat.set(3, 3);
    // Batch 4 fix: the mud was #C8B098, which computed dusk LIT 134 and
    // dawn LIT 119, a bright orange that dominated every daylight shot.
    // #B8A080 computes dusk LIT ~118 and dawn LIT ~95, still warm but no
    // longer blown orange, so the daylight shots read as the board's
    // blue-green reflective wetland.
    M.mud = lam("mudFlat", () => ({ map: mudTex, color: "#B8A080" }));
    // Ricks fix item 15: a second mud tile (different crack seed) so the
    // far discs do not repeat the main disc's tile identically.
    const mudTexB = crackedMudTex("crackedMudB");
    mudTexB.wrapS = mudTexB.wrapT = THREE.RepeatWrapping; mudTexB.repeat.set(3, 3);
    M.mudB = lam("mudFlatB", () => ({ map: mudTexB, color: "#B8A080" }));
    const mudDisc = (x: number, z: number, r: number, seed: number, y = 0.045, mat: THREE.Material = M.mud) => {
      const d = new THREE.Mesh(jitterDisc(new THREE.CircleGeometry(r, 48), 0.12, seed), mat);
      d.rotation.x = -Math.PI / 2; d.position.set(x, y, z); d.receiveShadow = true;
      R.add(d);
      return d;
    };
    // Batch 5 fix 2026-12-07: the MAIN disc is stored as this.mudMain so
    // update() can shrink it per shot (see the mud-scale block there).
    // The other discs are unchanged: the small islands, and the (-12,-8)
    // bridge disc that fills the gap to the farm slab.
    this.mudMain = mudDisc(0, -1, 9.5, SEED + 81);
    mudDisc(10, 2, 2.2, SEED + 83, 0.05, M.mudB);
    mudDisc(22, -18, 3, SEED + 84, 0.05, M.mudB);
    mudDisc(-14, 16, 2.5, SEED + 85, 0.05, M.mudB);
    // Fix2 2026-12-07: S14 (farmland wide) had a near-black water gap at the
    // bottom quarter of the frame between the (0,-1) mud disc and the farm
    // slab (batch 1 QA S14 7.0). This disc bridges the gap so the foreground
    // reads as cracked mud, not a black hole.
    // 12-shot rebuild 2026-12-07: y 0.045 -> 0.055. It was exactly
    // coplanar with the main disc (both y 0.045) where they overlap
    // (x -9.5..-5, z -10.5..-1), so the depth buffer flipped between the
    // two mud tiles and striped the overlap. 10 mm of separation ends it.
    mudDisc(-12, -8, 7, SEED + 86, 0.055, M.mudB);
    // tambak + farm mud slabs: raised land the ponds and rows sit on.
    const slabTex = crackedMudTex("crackedMudSlab");
    slabTex.wrapS = slabTex.wrapT = THREE.RepeatWrapping; slabTex.repeat.set(6, 4);
    M.slab = lam("mudSlab", () => ({ map: slabTex, color: "#9a8a70" }));
    const slabTambak = new THREE.Mesh(quadUp(14, 48, -12, 18, 1, 1, 0.03), M.slab);
    slabTambak.receiveShadow = true; R.add(slabTambak);
    // Batch 6 fix 2026-12-07: the farm slab extends east to x 0 (was
    // -8), so the B09 huts (moved toward the centre, x -3..-6) stand
    // fully on it instead of half over the water.
    const slabFarm = new THREE.Mesh(quadUp(-32, 0, -32, -8, 1, 1, 0.03), M.slab);
    slabFarm.receiveShadow = true; R.add(slabFarm);

    // ---- DELTA CHANNELS: three darker water strips running north
    // (z -10..-25), the river delta behind the bird in S06. ----
    // Batch 5 fix 2026-12-07: channel colour #5a8a6a -> #3f6b55
    // (deeper, less pale), so the delta channels read as water, not
    // flat pale slabs with hard rectangular edges.
    // Batch 6 fix 2026-12-07, NEW approach: the colour change was not
    // enough, the QUADS still read as flat rectangles with hard edges
    // (B06/B12). The channels are now jittered ELLIPSE discs (two
    // overlapping per channel, elongated along x, rim wobble 0.18), so
    // no channel has a straight edge or a corner anywhere.
    this.channelMat = new THREE.MeshLambertMaterial({ map: marshWaterTex("marshWaterChannel"), color: "#3f6b55" });
    const channelDisc = (cx: number, cz: number, rx: number, rz: number, seed: number) => {
      const ch = new THREE.Mesh(jitterDisc(new THREE.CircleGeometry(1, 48), 0.18, seed), this.channelMat);
      ch.rotation.x = -Math.PI / 2;
      ch.scale.set(rx, rz, 1);
      ch.position.set(cx, 0.02, cz);
      ch.receiveShadow = true;
      R.add(ch);
    };
    // old quads: [-14,2,-18,-12], [4,20,-22,-16], [-6,8,-27,-22]
    channelDisc(-9, -15, 7, 3.5, SEED + 91);
    channelDisc(-3, -15, 7, 3.2, SEED + 92);
    channelDisc(9, -19, 7, 3.5, SEED + 93);
    channelDisc(15, -19, 7, 3.2, SEED + 94);
    channelDisc(-2, -24.5, 6, 3, SEED + 95);
    channelDisc(4, -24.5, 6, 2.8, SEED + 96);
    // B12 foreground fill (wowo 2026-12-07 15:31, batch 8): two
    // NEAR-FIELD channel discs across the pull-out foreground (z 3.5-8.5),
    // so the lower frame reads as dark water strips, not one flat olive
    // wash. They sit 5 mm ABOVE the flood plane (y 0.065 vs 0.06) with
    // renderOrder 2, so they draw OVER the 92%-opaque flood (the batch 6
    // B05 beak ring was invisible for exactly this reason: it drew UNDER
    // the flood at renderOrder 1). Same jittered-ellipse shape and
    // channelMat as the far channels, so no new look is introduced.
    // Visible ONLY in B12 (stored as members, gated in update()).
    // Projection-verified at f1650: L spans x 0-81% at y ~81%, R spans
    // x 3-100% at y ~87%; both clear of the subtitle word "Mari" (37-63%
    // x at y 70-76%) and of the closing question (y 81-94% at f1750+ the
    // discs sit at y 73-76%, above it).
    const channelNearDisc = (cx: number, cz: number, rx: number, rz: number, seed: number) => {
      const ch = new THREE.Mesh(jitterDisc(new THREE.CircleGeometry(1, 48), 0.18, seed), this.channelMat);
      ch.rotation.x = -Math.PI / 2;
      ch.scale.set(rx, rz, 1);
      ch.position.set(cx, 0.065, cz);
      ch.renderOrder = 2;
      ch.receiveShadow = true;
      R.add(ch);
      return ch;
    };
    this.b12ChanL = channelNearDisc(-3.5, 5.5, 5.5, 2.0, SEED + 610);
    this.b12ChanR = channelNearDisc(4, 6.5, 6, 2.0, SEED + 611);

    // ---- TAMBAK GRIDS (S13/S14): 3x2 rectangular ponds (flat water quads)
    // separated by thin berm boxes. Ponds sit on the tambak mud slab. ----
    this.pondMat = new THREE.MeshLambertMaterial({ map: marshWaterTex("marshWaterPond"), color: "#4a7a62" });
    for (const px of [21.5, 30, 38.5]) for (const pz of [-3, 8]) {
      const pond = new THREE.Mesh(quadUp(px - 3.75, px + 3.75, pz - 4.5, pz + 4.5, 1, 1, 0.05), this.pondMat);
      pond.receiveShadow = true; R.add(pond);
    }
    // 12-shot rebuild 2026-12-07: the pale-orange additive streaks are
    // GONE. They read as white scratches on flat brown slabs (batch 2
    // S13 failed on the ponds), and the streak-free marshWaterTex plus
    // the blue-green LOOK water colour now carry the reflection. The
    // ponds are plain water quads on the tambak slab.
    {
      const bermM = lam("bermMud", () => ({ color: "#7a5a38" }));
      const berms: THREE.Mesh[] = [];
      for (const bx of [17.5, 26, 34.5, 43]) {
        const berm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 27), bermM);
        berm.position.set(bx, 0.15, 3); berm.castShadow = true; berm.receiveShadow = true; berms.push(berm);
      }
      for (const bz of [-9, 2.5, 14.5]) {
        const berm = new THREE.Mesh(new THREE.BoxGeometry(27, 0.3, 1.2), bermM);
        berm.position.set(30, 0.15, bz); berm.castShadow = true; berm.receiveShadow = true; berms.push(berm);
      }
      for (const berm of berms) R.add(berm);
    }

    // ---- FARMLAND ROWS (S14): alternating crop-green and soil-brown
    // thin rows on the farm mud slab at (-20, 0, -20). ----
    {
      const cropM = lam("cropGreen", () => ({ color: "#5a7a3a" }));
      const soilM = lam("soilBrown", () => ({ color: "#6a4a30" }));
      for (let i = 0; i < 8; i++) {
        const row = new THREE.Mesh(new THREE.BoxGeometry(22, 0.18, 1.6), i % 2 ? soilM : cropM);
        row.position.set(-20, 0.09, -30 + i * 2.4);
        row.castShadow = true; row.receiveShadow = true;
        R.add(row);
      }
    }

    // ---- STONES + FENCE (S14/S15/S17, Ricks fix item 15): specific props
    // so the mud is not one repeating tile. Stones scattered on the main
    // mud disc and beside the nest and the document; a low wooden fence
    // along the farmland edge at (-14, 0, -10). ----
    {
      const stoneM = lam("mudStone", () => ({ color: "#8a7a66" }));
      const sr = rng(SEED + 300);
      const stoneSpots: [number, number, number][] = [];
      for (let i = 0; i < 8; i++) {
        const a = sr() * 6.28, rr = 1.5 + sr() * 6.5;
        stoneSpots.push([Math.cos(a) * rr, 0.08, -1 + Math.sin(a) * rr]);
      }
      // Fix round 2: the stone at (1.2, -3.8) overlapped the PUNAH
      // document's left edge in S16, so it moves to (4.0, -4.6), clear
      // of the document at (2, -3).
      stoneSpots.push([-7.2, 0.08, -3.2], [-8.8, 0.08, -4.6], [2.8, 0.08, -2.2], [4.0, 0.08, -4.6]);
      for (const [sx, sy, sz] of stoneSpots) {
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + sr() * 0.14, 0), stoneM);
        st.position.set(sx, sy, sz);
        st.scale.y = 0.6 + sr() * 0.3;
        st.rotation.set(sr() * 3, sr() * 3, sr() * 3);
        st.castShadow = true; st.receiveShadow = true;
        R.add(st);
      }
      const fenceM = lam("fenceWood", () => ({ color: "#5a4028" }));
      for (let i = 0; i < 5; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), fenceM);
        post.position.set(-18 + i * 2, 0.55, -10);
        post.castShadow = true; post.receiveShadow = true;
        R.add(post);
      }
      for (const ry of [0.45, 0.85]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 0.06), fenceM);
        rail.position.set(-14, ry, -10);
        rail.castShadow = true; rail.receiveShadow = true;
        R.add(rail);
      }
    }

    // ---- REEDS: the shared material for every clump. ----
    this.reedMat = new THREE.MeshLambertMaterial({ map: reedTex("reedTex"), color: "#CFC8B8" });
    const addClump = (x: number, z: number, n: number, h: number, seed: number) => {
      const g = mkReedClump(x, z, n, h, seed, this.reedMat);
      R.add(g);
      this.reedClumps.push({ g, ph: seed * 0.37 });
      return g;
    };
    // ring around the bird anchor: dense enough to frame the bird, with a
    // gap toward the south camera (+z) so S01/S03/S05 keep the bird clear.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      if (a > 1.0 && a < 2.1) continue; // the south gap, toward the S01 camera
      const rr = 2.8 + (i % 3) * 0.7;
      addClump(Math.cos(a) * rr, -1 + Math.sin(a) * rr, 8 + (i % 3) * 2, 1.1, SEED + 200 + i);
    }
    // Fix2 2026-12-07: the right clump was at (0.8, 2.6), dead on the S02 camera
    // sight line, so its near blades blurred into a dark band over the right
    // quarter of S02 and hid the red list book. Moved to (1.1, 2.7): the S02
    // sight line (x ~0.06 at z 2.7) now clears it by ~0.59 m, while the S07
    // sight line (x ~0.85 at z 2.7) still runs through the clump, so S07 keeps
    // the bird half-hidden. Fix2: (1.1, 2.7) hid ~90% of the bird in S07
    // (batch 1 QA S07 6.0: only the yellow wattle tag peeked through, it read
    // as a missing bird). Moved to (1.5, 2.8), thinned to 9 blades, height
    // 1.5 -> 1.15: the head and most of the body now show, the tail stays
    // behind the reeds, so the bird reads as hard to spot, not missing.
    // S02/S01 sight lines clear it by even more than before.
    // Fix3 2026-12-07: the S07 clumps also sit on the S03/S05 sight lines
    // (fix3_diag.py: S07L box covers 88% of the bird width in S03, S07R
    // 95% in S05; the fix2 fg move worked, 0% overlap, but the clumps were
    // never moved). Stored as members so update() can hide them for
    // S03/S05 only; S01/S02/S04/S06/S07 keep them.
    this.s07R = addClump(1.5, 2.8, 9, 1.15, SEED + 220);
    this.s07L = addClump(-0.7, 2.2, 12, 1.4, SEED + 221);
    // B05v2 reed clumps (wowo 2026-12-07 15:08, "half-hidden in the
    // reeds"): the bird forages at (0, 0, 0.5) with the reeds framing it
    // on the TAIL side. Projection-verified at f540 (proj_trulekjawa.py):
    // b05ReedsL centre projects to screen (18%, 66%), top (17%, 33%),
    // its blades span x -1%..38% and cross the tail (21%) and the body's
    // left edge, never the head/eye (76-78%, 40+ points clear);
    // b05ReedsBack centre (28%, 57%), top (27%, 25%), a background
    // layer behind the bird on the same side. NO right-side clump: the
    // head and beak occupy screen x 68-91%, and the narrow horizontal
    // half-fov leaves no right-side spot that does not cross the head.
    // Visible ONLY in B05 (gated in update()); every other shot keeps
    // its exact reeds.
    this.b05ReedsL = addClump(-0.7, 0.5, 10, 1.15, SEED + 600);
    this.b05ReedsBack = addClump(-1.3, -0.8, 8, 1.4, SEED + 601);
    // B12 foreground fill (wowo 2026-12-07 15:31, "B12 isi depannya",
    // batch 8): three TALL foreground reed clumps in the pull-out
    // foreground, so the lower frame has layered depth instead of a flat
    // olive wash. A left (-1.8, 3.5, h 1.9), B right (1.6, 3.0, h 1.6),
    // C tall centre (-0.5, 0.5, h 1.9, tallest blade ~2.5 m). They drift
    // INTO frame during the pull-out (A/B are off-frame at f1500, in at
    // f1650) and stay clear of the subtitle word "Mari" (37-63% x at
    // y 70-76%: A spans x ~14-27%, B ~70-80%, C's base is at y ~66%,
    // above the word band) and of the sun path (C's top at x ~44%,
    // y ~51% only touches the sun band's left end). Visible ONLY in B12
    // (gated in update()); every other shot keeps its exact reeds.
    this.b12ReedsA = addClump(-1.8, 3.5, 12, 1.9, SEED + 620);
    this.b12ReedsB = addClump(1.6, 3.0, 10, 1.6, SEED + 621);
    this.b12ReedsC = addClump(-0.5, 0.5, 10, 1.9, SEED + 622);
    // S10 reed bed at (10, 0, 2): the searchers walk through it.
    addClump(9, 1, 12, 1.3, SEED + 230);
    addClump(11, 3, 12, 1.3, SEED + 231);
    addClump(10, -0.5, 10, 1.2, SEED + 232);
    // S06: reeds behind the bird, in front of the delta channels.
    addClump(2, -6, 10, 1.2, SEED + 240);
    addClump(-4, -8, 10, 1.2, SEED + 241);
    addClump(6, -10, 9, 1.1, SEED + 242);
    // channel banks + far edges, so the wides never end in empty water.
    addClump(-8, -14, 9, 1.1, SEED + 250);
    addClump(2, -18, 9, 1.1, SEED + 251);
    addClump(10, -20, 9, 1.1, SEED + 252);
    addClump(-2, -24, 8, 1.0, SEED + 253);
    addClump(-18, 8, 10, 1.2, SEED + 254);
    addClump(16, -6, 10, 1.2, SEED + 255);
    addClump(-14, -14, 9, 1.1, SEED + 256);
    addClump(20, 14, 9, 1.1, SEED + 257);
    addClump(-24, -8, 9, 1.1, SEED + 258);
    addClump(30, -14, 9, 1.1, SEED + 259);
    // Ricks fix item 15: reeds of different heights, so the reed beds do
    // not read as one repeated clump: tall (1.8 m) sentinels and short
    // (0.6 m) young shoots at new spots.
    addClump(-6, -4, 8, 1.8, SEED + 260);
    addClump(14, -2, 8, 1.8, SEED + 261);
    addClump(-16, 4, 8, 1.8, SEED + 262);
    addClump(4, -3, 10, 0.6, SEED + 263);
    addClump(-2, 6, 10, 0.6, SEED + 264);
    addClump(18, 2, 10, 0.6, SEED + 265);

    // ---- TREELINE PANORAMAS: painted 360 deg tree bands (near r 55,
    // far r 120), transparent above the canopy so the real sky shows
    // through. One palette per phase; update() swaps the maps. ----
    const pals: Record<Phase, TreelinePal> = {
      dawn: { far: ["#5a6a5e", "#46544e"], mid: ["#4a4438", "#332e28"], near: ["#2e3a24", "#1e2818"], mountain: ["#8a9a90", "#5a6a5e"], haze: "rgba(232,184,144,0.18)", rim: "rgba(255,190,140,0.3)" },
      day: { far: ["#5a6a7a", "#46545e"], mid: ["#3e4a3a", "#2c3628"], near: ["#24301e", "#16200f"], mountain: ["#8aa8b8", "#5a6a7a"], haze: "rgba(200,216,232,0.20)", rim: "rgba(255,255,255,0.25)" },
      dusk: { far: ["#7a4a52", "#52303c"], mid: ["#4a3226", "#332216"], near: ["#2c2214", "#1c160c"], mountain: ["#a88a8a", "#7a4a52"], haze: "rgba(240,144,72,0.20)", rim: "rgba(255,150,80,0.35)" },
      grey: { far: ["#5a6068", "#42484e"], mid: ["#3c4248", "#2c3034"], near: ["#22262a", "#16181a"], mountain: ["#8a94a0", "#5a6068"], haze: "rgba(154,164,180,0.22)", rim: null },
    };
    // Batch 4 fix: the far panoramas get a mountain ridge (mountain=true)
    // painted above the far tree band, so the B01 establishing shot and
    // the B12 pull-out show a soft blue-green mountain on the horizon
    // like the board panel. The near panoramas have no mountain.
    // Batch 6 fix 2026-12-07, NEW approach: the painted mountain (even
    // the batch 5 "real ridge" with blur 2 and jagged harmonics) still
    // read as a soft green/grey blob in every still, because it is a
    // painted texture on a cylinder wall. The mountain is now REAL
    // GEOMETRY (the ridge strip below, z -150), so the far panoramas
    // are built with mountain=false and the blob is gone.
    this.treelineMaps = {
      dawn: { near: treelinePanorama("treeNearDawn", pals.dawn, 40, -5, 6, 3), far: treelinePanorama("treeFarDawn", pals.dawn, 50, -5, 10, 4, false) },
      day: { near: treelinePanorama("treeNearDay", pals.day, 40, -5, 6, 3), far: treelinePanorama("treeFarDay", pals.day, 50, -5, 10, 4, false) },
      dusk: { near: treelinePanorama("treeNearDusk", pals.dusk, 40, -5, 6, 3), far: treelinePanorama("treeFarDusk", pals.dusk, 50, -5, 10, 4, false) },
      grey: { near: treelinePanorama("treeNearGrey", pals.grey, 40, -5, 6, 3), far: treelinePanorama("treeFarGrey", pals.grey, 50, -5, 10, 4, false) },
    };
    this.treelineNear = new THREE.Mesh(
      new THREE.CylinderGeometry(55, 55, 45, 96, 1, true),
      new THREE.MeshBasicMaterial({ map: this.treelineMaps.dawn.near, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    this.treelineNear.position.y = 17.5;
    this.treelineNear.layers.set(NOINK);
    R.add(this.treelineNear);
    this.treelineFar = new THREE.Mesh(
      new THREE.CylinderGeometry(120, 120, 55, 96, 1, true),
      new THREE.MeshBasicMaterial({ map: this.treelineMaps.dawn.far, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    this.treelineFar.position.y = 22.5;
    this.treelineFar.layers.set(NOINK);
    R.add(this.treelineFar);

    // ---- REAL 3D TREES (batch 6 fix 2026-12-07, NEW approach): the
    // treeline is a painted texture on a cylinder, so repainting its
    // bands (ampY, twice) could never add vertical structure; it stayed
    // a flat band in every still. Now real tree masses (trunk + 2-3
    // canopy blobs, seeded, r 32-52, heights 10-24 m) stand IN FRONT of
    // the near panorama wall (r 55), so the treeline has real depth,
    // vertical variation and parallax. They keep clear of the huts, the
    // excavator and the sun-path corridor, so no shot's subject is
    // occluded. Canopy colour is set per phase in update().
    this.treeTrunkMat = lam("treeTrunk", () => ({ color: "#3a2e22" }));
    this.treeCanopyMat = lam("treeCanopy", () => ({ color: "#24301e" }));
    {
      const treeR = rng(SEED + 500);
      const trunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 1, 6);
      trunkGeo.translate(0, 0.5, 0);
      const canopyGeo = new THREE.IcosahedronGeometry(1, 0);
      for (let i = 0; i < 40; i++) {
        const a = treeR() * Math.PI * 2;
        const rr = 32 + treeR() * 20;
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        // exclusion zones: huts (x -14..0, z -32..-20), excavator
        // (x 6..22, z -14..2), sun-path corridor (x -5..5, z -28..-4)
        if (x > -14 && x < 0 && z > -32 && z < -20) continue;
        if (x > 6 && x < 22 && z > -14 && z < 2) continue;
        if (x > -5 && x < 5 && z > -28 && z < -4) continue;
        const h = 10 + treeR() * 14;
        const tree = new THREE.Group();
        const trunkH = h * 0.45;
        const trunk = new THREE.Mesh(trunkGeo, this.treeTrunkMat);
        trunk.scale.set(1 + treeR() * 0.5, trunkH, 1 + treeR() * 0.5);
        trunk.castShadow = true;
        tree.add(trunk);
        const nBlob = 2 + Math.floor(treeR() * 2);
        for (let b = 0; b < nBlob; b++) {
          const blob = new THREE.Mesh(canopyGeo, this.treeCanopyMat);
          const br = 2 + treeR() * 2.5;
          blob.scale.set(br, br * (0.7 + treeR() * 0.3), br);
          blob.position.set((treeR() - 0.5) * 3, trunkH + b * 1.5 + treeR() * 2, (treeR() - 0.5) * 3);
          blob.castShadow = true;
          tree.add(blob);
        }
        tree.position.set(x, 0, z);
        tree.rotation.y = treeR() * Math.PI * 2;
        R.add(tree);
      }
    }

    // ---- GEOMETRY MOUNTAIN RIDGE (batch 6 fix 2026-12-07, NEW
    // approach): a jagged triangle strip at z -150, x -180..180, peaks
    // 42-68 m, blue-grey (per-phase colour in update()), so the mountain
    // is a defined silhouette with real geometry instead of the painted
    // soft blob. A low pass (peaks ~23 m) at x +15..+65 clears the dusk
    // sun's azimuth (az 15, the sun sits at ~26 m height at z -150),
    // so the sunset glow is not walled off. The ridge is fogged, so it
    // reads hazy and distant, and it shows through the transparent
    // upper part of the far panorama wall.
    {
      const ridgeR = rng(SEED + 510);
      const ph1 = ridgeR() * 6.28, ph2 = ridgeR() * 6.28, ph3 = ridgeR() * 6.28;
      const sstep = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
      const NX = 60;
      const posArr: number[] = [];
      const idxArr: number[] = [];
      for (let i = 0; i <= NX; i++) {
        const x = -180 + (360 / NX) * i;
        let peak = 54 + 10 * Math.sin((Math.PI * 2 * x) / 180 + ph1) + 6 * Math.sin((Math.PI * 2 * 3 * x) / 180 + ph2) + 4 * Math.sin((Math.PI * 2 * 7 * x) / 180 + ph3);
        peak = Math.max(42, Math.min(68, peak));
        // dusk-sun valley: 0 outside x 10..70, 1 inside x 25..55
        const bump = sstep(10, 25, x) * (1 - sstep(55, 70, x));
        peak = 15 + (peak - 15) * (1 - 0.8 * bump);
        posArr.push(x, peak, -150, x, -5, -150);
      }
      for (let i = 0; i < NX; i++) {
        const a = i * 2;
        idxArr.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const ridgeGeo = new THREE.BufferGeometry();
      ridgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(posArr, 3));
      ridgeGeo.setIndex(idxArr);
      ridgeGeo.computeVertexNormals();
      this.ridgeMat = new THREE.MeshBasicMaterial({ color: "#8aa8b8", side: THREE.DoubleSide, fog: true });
      const ridge = new THREE.Mesh(ridgeGeo, this.ridgeMat);
      ridge.layers.set(NOINK);
      R.add(ridge);
    }

    // 12-shot rebuild 2026-12-07: the museum drawer is GONE (it belonged
    // to the old S08; the 12-shot board has no museum shot, and the 1939
    // facts live in the B10 photo card).

    // ---- BOAT (S09): a simple wooden hull with two benches, floating on
    // the water at (12, 0, 6). Bobs gently in update(). ----
    {
      const boat = new THREE.Group();
      const hullM = lam("boatWood", () => ({ color: "#6a4a28" }));
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 1.0), hullM);
      hull.position.y = 0.18; hull.castShadow = true; hull.receiveShadow = true; boat.add(hull);
      for (const bx of [-0.6, 0.6]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.9), hullM);
        bench.position.set(bx, 0.38, 0); boat.add(bench);
      }
      for (const bz of [-0.48, 0.48]) {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.06), hullM);
        rim.position.set(0, 0.42, bz); boat.add(rim);
      }
      boat.position.set(12, 0, 6);
      boat.rotation.y = 0.5;
      R.add(boat);
      this.boat = boat;
    }

    // ---- SECOND BOAT (S06/S13, Ricks fix item 15): a smaller empty boat
    // moored near the delta at (18, 0, -10), so the wide shots have a
    // second specific object instead of empty water. Bobs in update(). ----
    {
      const boat2 = new THREE.Group();
      const hullM = lam("boatWood", () => ({ color: "#6a4a28" }));
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 0.8), hullM);
      hull.position.y = 0.14; hull.castShadow = true; hull.receiveShadow = true; boat2.add(hull);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.7), hullM);
      bench.position.set(0, 0.3, 0); boat2.add(bench);
      boat2.position.set(18, 0, -10);
      boat2.rotation.y = 1.2;
      R.add(boat2);
      this.boat2 = boat2;
    }

    // ---- EMPTY NEST (S11): a flattened twig torus with a dark cup and a
    // lone feather beside it, at (-8, 0, -4). ----
    {
      const nest = new THREE.Group();
      const nestM = new THREE.MeshLambertMaterial({ map: nestTex("nestTex"), color: "#D8C8B0" });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 8, 20), nestM);
      ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1, 0.55); ring.castShadow = true; ring.receiveShadow = true;
      ring.position.y = 0.08; nest.add(ring);
      const cup = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20),
        new THREE.MeshLambertMaterial({ color: "#2e1e0e" }));
      cup.rotation.x = -Math.PI / 2; cup.position.y = 0.06; nest.add(cup);
      // Fix2 2026-12-07: the flat white feather plane read as a white bar
      // (batch 1 QA S11 7.0). The lone feather is now a proper drawFeather
      // Fx in cast.ts (id 11).
      nest.position.set(-8, 0.06, -4);
      R.add(nest);
    }

    // 12-shot rebuild 2026-12-07: the PUNAH document is GONE (it belonged
    // to the old S16; it sat at (2, 0, -3), right where the new B02/B05
    // bird walks and pecks, so it would read as a random white paper in
    // the intro. The 1939 facts live in the B10 photo card now).

    // ---- EXCAVATOR (B08): a yellow CAT-style excavator built from code,
    // on cleared land with felled-tree stumps, at (14, 0, -6). Refs:
    // excavator-aerial.jpg (yellow machine between marsh and waterway,
    // arm extended) and excavator-mats.jpg (CAT in mud, black cab,
    // raised boom, bucket down). Visible in B08 only (update()).
    // All boxes/cylinders, no GLB. Yellow #E8A81C, dark steel #2A2A2E.
    {
      const ex = new THREE.Group();
      const yellow = lam("exYellow", () => ({ color: "#E8A81C" }));
      const dark = lam("exDark", () => ({ color: "#2A2A2E" }));
      const steel = lam("exSteel", () => ({ color: "#5A5A60" }));
      const glass = lam("exGlass", () => ({ color: "#7FB2C9" }));
      // tracks: two dark tread boxes
      for (const tz of [-0.55, 0.55]) {
        const tr = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.5), dark);
        tr.position.set(0, 0.18, tz); tr.castShadow = true; tr.receiveShadow = true; ex.add(tr);
      }
      // rotating platform + body
      const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.25, 12), steel);
      plat.position.y = 0.48; plat.castShadow = true; ex.add(plat);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 1.4), yellow);
      body.position.set(-0.2, 0.95, 0); body.castShadow = true; body.receiveShadow = true; ex.add(body);
      // counterweight at the back
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 1.3), yellow);
      cw.position.set(-1.1, 0.9, 0); cw.castShadow = true; ex.add(cw);
      // cab: dark box with a glass front, on the left side
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.7), dark);
      cab.position.set(0.3, 1.55, 0.35); cab.castShadow = true; ex.add(cab);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.05), glass);
      win.position.set(0.3, 1.6, 0.72); ex.add(win);
      // boom: long yellow box angled up from the body front. Batch 5
      // fix 2026-12-07: the arm is FOLDED into a parked pose (boom up
      // to 1.0 rad, stick tucked down from the boom tip, bucket near
      // the body) so the whole machine fits the narrow portrait frame.
      // The old extended arm (boom 0.6 rad, stick -0.9, bucket at
      // local x 3.9, teeth at 4.575) made the machine 5.9 m long and
      // the boom tip projected to x 104.7 percent and the bucket to
      // x 124 percent at f975 even with the body centred. Folded, the
      // machine is ~4.8 m long: boom tip local (2.30,2.99), bucket
      // local (2.75,0.85), teeth right edge local x 3.425. Matches
      // the excavator-mats.jpg ref (raised boom, bucket down).
      const boom = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 0.4), yellow);
      boom.position.set(1.6, 1.9, 0); boom.rotation.z = 1.0; boom.castShadow = true; ex.add(boom);
      // stick: second yellow box tucked down from the boom tip (2.30,2.99).
      // Centre (2.47,2.0) rot -1.4 puts the top end at the boom tip and
      // the bottom end at (2.64,1.02), just above the bucket.
      const stick = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.28, 0.32), yellow);
      stick.position.set(2.47, 2.0, 0); stick.rotation.z = -1.4; stick.castShadow = true; ex.add(stick);
      // bucket: dark steel scoop tucked near the body, teeth forward.
      // Centre (2.75,0.85), right edge x 3.2, teeth at x 3.25 (edge 3.425).
      const bucket = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.8), steel);
      bucket.position.set(2.75, 0.85, 0); bucket.rotation.z = 0.3; bucket.castShadow = true; ex.add(bucket);
      for (const bz of [-0.3, 0, 0.3]) {
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.12), dark);
        tooth.position.set(3.25, 0.65, bz); ex.add(tooth);
      }
      ex.position.set(14, 0, -6);
      ex.rotation.y = -0.5;
      R.add(ex);
      this.excavator = ex;
      // cleared land: a bare-earth disc under the machine, so it reads as
      // cleared ground, not marsh. Batch 4 fix: the old colour #C8B898
      // computed dusk LIT 207 and shadowed 188 even after the shadeLift
      // fix, a blown-out pale blob; #8A6A4A computes dusk LIT 128 and
      // shadowed 114. Plus felled-tree stumps (already dark cut wood
      // #6A4A28; their white-cup read was the shadeLift inversion, fixed
      // in shade.ts, so they are NOT repainted).
      const clearM = lam("clearEarth", () => ({ color: "#8A6A4A" }));
      const clear = new THREE.Mesh(jitterDisc(new THREE.CircleGeometry(6, 48), 0.1, SEED + 400), clearM);
      clear.rotation.x = -Math.PI / 2; clear.position.set(14, 0.05, -6); clear.receiveShadow = true;
      R.add(clear);
      const stumpM = lam("stumpWood", () => ({ color: "#6A4A28" }));
      const sr2 = rng(SEED + 401);
      for (let i = 0; i < 6; i++) {
        const a = sr2() * 6.28, rr = 3 + sr2() * 3.5;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.28 + sr2() * 0.12, 0.34, 0.5, 10), stumpM);
        st.position.set(14 + Math.cos(a) * rr, 0.25, -6 + Math.sin(a) * rr);
        st.castShadow = true; st.receiveShadow = true; R.add(st);
      }
    }

    // ---- HUTS (B09): three Kampung Naga style stilt huts in the
    // distance (steep thatched A-frame roofs, white plaster walls,
    // wooden stilt bases). Refs: village-kampung-naga.jpg,
    // village-terraces.webp. Visible in B09 only (update()).
    {
      const huts = new THREE.Group();
      // Batch 6 fix 2026-12-07: the walls were #E8E0D0 (near-white
      // plaster), which blew out to flat white rectangles in the dusk
      // light. Now a warm shaded tan (#C8B090), so the walls read as
      // plaster in warm light instead of blown-out white.
      const wallM = lam("hutWall", () => ({ color: "#C8B090" }));
      const thatchM = lam("hutThatch", () => ({ color: "#5A4028" }));
      const woodM = lam("hutWood", () => ({ color: "#6A4A2E" }));
      const buildHut = (x: number, z: number, s: number, rotY: number) => {
        const h = new THREE.Group();
        // stilt legs
        for (const [lx, lz] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]] as const) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.18), woodM);
          leg.position.set(lx, 0.45, lz); leg.castShadow = true; h.add(leg);
        }
        // floor + white walls
        const floor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 1.8), woodM);
        floor.position.y = 0.95; h.add(floor);
        const walls = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 1.6), wallM);
        walls.position.y = 1.65; walls.castShadow = true; walls.receiveShadow = true; h.add(walls);
        // steep thatched roof: two sloped planes meeting at a ridge
        for (const side of [-1, 1]) {
          const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 2.2), thatchM);
          roof.position.set(side * 0.62, 2.85, 0);
          roof.rotation.z = side * -0.85;
          roof.castShadow = true; h.add(roof);
        }
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.3), woodM);
        ridge.position.set(0, 3.35, 0); h.add(ridge);
        h.position.set(x, 0, z); h.rotation.y = rotY; h.scale.setScalar(s);
        huts.add(h);
      };
      // Batch 4 fix: the old huts (-16,-18), (-20,-22), (-24,-19) were
      // ~28 degrees off-axis from the B09 dolly-out camera, out of frame
      // by angle (not hidden by reeds). The first move to x -8..-12 at
      // z -19..-22 put hut 1 and 2 in frame but hut 3 still 9 percent
      // off the left edge. The huts are now further out (z -26..-29, still
      // on the farm slab), where the same x offset is a narrower angle
      // (9-15 degrees off-axis with the new B09 end look (-2,0.5,-12)
      // and fov 60), so all three are inside the frame at f1125.
      // Batch 6 fix 2026-12-07, NEW approach: in frame is not enough,
      // the huts were still small (~8% tall) and clustered at the left
      // edge, reading as white boxes. They move TOWARD THE CENTRE
      // (x -3..-6, ~5 m right) and grow ~40% (scales 1.4/1.6/1.3), so
      // they read as the subject at ~14% tall near the centre-left,
      // not as edge clutter. The farm slab extends east to x 0 so they
      // stand fully on it. Verified by projection in proj_trulekjawa.py.
      buildHut(-3, -22, 1.4, 0.3);
      buildHut(-5, -25, 1.6, -0.2);
      buildHut(-6, -23, 1.3, 0.6);
      R.add(huts);
      this.huts = huts;
    }

    // ---- SUN PATH (B11/B12): a bright additive streak on the water
    // leading toward the low sun, so the sunset shots have a glowing
    // path like the board (sunset-flock.jpg, habitat-golden-reeds.jpg).
    // The texture brightens toward the sun end (texture y 0) and fades
    // at the sides; the plane is angled -15 deg (rotation.z) toward the
    // dusk sun azimuth. Visible in B11/B12 only (update()).
    {
      const spTex = ctex("sunPath", 256, 256, (cg) => {
        const gr = cg.createLinearGradient(0, 256, 0, 0);
        gr.addColorStop(0, "rgba(255,180,90,0)");
        gr.addColorStop(0.6, "rgba(255,180,90,0.35)");
        gr.addColorStop(1, "rgba(255,190,110,0.9)");
        cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
        const gv = cg.createLinearGradient(0, 0, 256, 0);
        gv.addColorStop(0, "rgba(0,0,0,1)"); gv.addColorStop(0.25, "rgba(0,0,0,0)");
        gv.addColorStop(0.75, "rgba(0,0,0,0)"); gv.addColorStop(1, "rgba(0,0,0,1)");
        cg.globalCompositeOperation = "destination-out";
        cg.fillStyle = gv; cg.fillRect(0, 0, 256, 256);
        cg.globalCompositeOperation = "source-over";
      });
      const spMat = new THREE.MeshBasicMaterial({ map: spTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
      this.sunPath = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), spMat);
      this.sunPath.rotation.set(-Math.PI / 2, 0, -0.26);
      this.sunPath.scale.set(3, 25, 1);
      this.sunPath.position.set(0, 0.02, -12);
      this.sunPath.layers.set(NOINK);
      R.add(this.sunPath);
    }

    // ---- FIRE SMOKE PLUME (S12 only): a BIG forest fire at the
    // marsh/treeline edge, NOT a horizontal bank and NOT one small
    // campfire. Reference photos (~/workspace/trulekjawa-smoke-refs/,
    // wowo's picks, combined 2+3): Bighorns dusk (massive column,
    // orange-red lit base fading to dark purple-grey at the top,
    // closest to S12's dusk palette) + Chinon ridge (brown-orange
    // plume billowing above a treeline, closest composition to S12).
    // Fix6 2026-12-07: the plume read as fire smoke (wowo approved the
    // look, fix6 scored 8.0) but was too small ("ini okeee tapi
    // terlalu kecil, kebakaran hutan kan besar"). Fix7 scales it up:
    // a broad burning front of 4 fires along the treeline (screen x
    // ~21/40/60/78%, all at the horizon y ~43%) + 3 smoke columns
    // rising from them, merging into one wide billowing top mass that
    // dominates the upper sky. Colours follow Bighorns: orange-lit
    // brown at the base, fading to dark purple-grey at the top; the
    // texture is CLUMPY (overlapping blobs), not a smooth ball, so it
    // billows like real smoke instead of reading as cloud puffs.
    // Positions solved by projection (/tmp/fix7_diag.py, same projector
    // as fix6, validated against fix5). At f1059 the smoke spans
    // screen x ~5-100% and y ~-11% (bleeding off the top) to ~47%,
    // with the fires glowing along the horizon and nothing reaching
    // the subtitle (y ~72%) or the foreground reeds (bottom corners).
    // renderOrder 10 on every plume/fire sprite: the treeline panorama
    // cylinders are transparent, depthWrite false, centred at the origin,
    // so they sort as "near" and paint over farther transparent sprites
    // (this is what hid fix4's bank). Drawing the plume AFTER the
    // treeline is geometrically correct here: the fire burns at the
    // marsh edge IN FRONT of the treeline wall (z -35 vs wall z -50),
    // so its smoke rises in front of the trees.
    // The pink dusk cloud is untouched (S13-S16 share it, passed).
    const smokeTex = ctex("smokePlumeFire", 128, 128, (cg, rr) => {
      // Clumpy billow texture: 6 overlapping radial blobs at seeded
      // offsets, dark brown-grey (fire smoke, not neutral grey), alpha
      // ~0.85 in the lumps, fading to 0 at the rim. The lumps make each
      // sprite read as a cauliflower billow, not a smooth ball.
      cg.clearRect(0, 0, 128, 128);
      const blobs: [number, number, number, number][] = [];
      for (let i = 0; i < 6; i++) blobs.push([64 + (rr() - 0.5) * 56, 64 + (rr() - 0.5) * 56, 22 + rr() * 18, 0.55 + rr() * 0.35]);
      for (const [bx, by, br, ba] of blobs) {
        const gr = cg.createRadialGradient(bx, by, 1, bx, by, br);
        gr.addColorStop(0, `rgba(64,54,46,${ba.toFixed(2)})`);
        gr.addColorStop(0.7, `rgba(60,50,43,${(ba * 0.6).toFixed(2)})`);
        gr.addColorStop(1, "rgba(56,47,40,0)");
        cg.fillStyle = gr;
        cg.beginPath(); cg.arc(bx, by, br, 0, 6.2832); cg.fill();
      }
    });
    // Fire glow texture: soft warm-orange radial halo.
    const glowTex = ctex("fireGlow", 128, 128, (cg) => {
      const gr = cg.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,190,90,0.95)"); gr.addColorStop(0.35, "rgba(255,140,40,0.55)"); gr.addColorStop(0.7, "rgba(255,90,20,0.18)"); gr.addColorStop(1, "rgba(255,80,20,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
    });
    // Flame tongue texture: a defined tongue SHAPE (wide base, tapering
    // to a point at the top, leaning slightly), with a darker orange edge
    // and a bright yellow-white core. Fix round 2: the old radial
    // gradient blob read as a soft glowing column, not a flame; the
    // tongue now has an edge that reads through the bloom.
    const flameTex = ctex("flameTongue", 64, 128, (cg) => {
      const tongue: [number, number][] = [[32, 6], [40, 26], [46, 52], [50, 78], [48, 100], [42, 118], [32, 124], [22, 118], [16, 100], [14, 78], [18, 52], [24, 26]];
      cg.beginPath();
      tongue.forEach(([x, y], i) => { if (i) cg.lineTo(x, y); else cg.moveTo(x, y); });
      cg.closePath();
      const gr = cg.createLinearGradient(0, 124, 0, 6);
      gr.addColorStop(0, "rgba(255,240,180,0.95)");
      gr.addColorStop(0.45, "rgba(255,170,60,0.9)");
      gr.addColorStop(0.8, "rgba(255,110,30,0.7)");
      gr.addColorStop(1, "rgba(255,80,20,0.25)");
      cg.fillStyle = gr; cg.fill();
      cg.strokeStyle = "rgba(200,80,16,0.85)"; cg.lineWidth = 3; cg.stroke();
      const core: [number, number][] = [[32, 40], [37, 62], [40, 84], [38, 104], [32, 112], [26, 104], [24, 84], [27, 62]];
      cg.beginPath();
      core.forEach(([x, y], i) => { if (i) cg.lineTo(x, y); else cg.moveTo(x, y); });
      cg.closePath();
      const cg2 = cg.createLinearGradient(0, 112, 0, 40);
      cg2.addColorStop(0, "rgba(255,250,220,0.95)");
      cg2.addColorStop(1, "rgba(255,220,120,0.6)");
      cg.fillStyle = cg2; cg.fill();
    });
    // Scorched ground texture: dark radial patch, opaque centre fading out.
    const scorchTex = ctex("scorchPatch", 128, 128, (cg) => {
      const gr = cg.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, "rgba(22,14,9,0.92)"); gr.addColorStop(0.6, "rgba(30,20,12,0.6)"); gr.addColorStop(1, "rgba(35,24,14,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
    });
    // Fire front: [x, haloScale, coreScale, patchScaleX, patchScaleY].
    // Four fires along the treeline at z -35: screen x ~21/40/60/78%,
    // all at the horizon y ~43%. The hero fire (4.4, screen 60%) is
    // the biggest; it keeps the fix6 position. Ricks fix item 6: the old
    // glow sprites (halo 3.5-5.0, core 2.2-3.2) read as four glowing
    // ORBS, not fire. The glows shrink to a tight hot core and the
    // flame tongues below grow to do the reading; the flickering point
    // light (update()) spills orange onto the mud and reeds.
    const FIRE_Z = -35;
    const FIRES: [number, number, number, number, number][] = [
      [-6, 2.0, 1.2, 0.8, 0.6],
      [-1, 2.4, 1.5, 1.0, 0.7],
      [4.4, 2.6, 1.8, 1.2, 0.8],
      [9.5, 2.0, 1.2, 0.8, 0.6],
    ];
    // Plume table: [x, y, z, scale, opacity, tintR, tintG, tintB, rp].
    // Three columns (hero 9 puffs + two side columns of 8), all spaced
    // 2.0 m apart to match the +2.0 rise loop in update(), plus a
    // 5-puff top cap that bleeds off the top of the frame. Tint:
    // orange (1.0,0.62,0.38) at the base fading to purple-grey
    // (0.62,0.60,0.68) at the top. Rise phases are staggered per
    // column (rp offset) so the columns do not bob in lockstep.
    const plumeSpots: [number, number, number, number, number, number, number, number, number][] = [];
    const addColumn = (fx: number, n: number, topy: number, lean: number, sc0: number, sck: number, rpOff: number) => {
      for (let i = 0; i < n; i++) {
        const by = 0.8 + i * 2.0;
        const k = by / topy;
        const bx = fx + lean * k;
        const sc = sc0 + k * sck;
        const op = 0.95 - k * 0.2;
        const tr = 1.0 - k * 0.38, tg = 0.62 - k * 0.02, tb = 0.38 + k * 0.3;
        plumeSpots.push([bx, by, FIRE_Z, sc, op, tr, tg, tb, i * 0.6 + rpOff]);
      }
    };
    addColumn(4.4, 9, 19, 1.5, 5.0, 5.0, 0);
    addColumn(-1, 8, 17, 1.0, 4.5, 4.5, 0.7);
    addColumn(9.5, 8, 17, 1.0, 4.5, 4.5, 1.3);
    // Top cap: 5 big purple-grey puffs across the top of the frame.
    const capSpots: [number, number, number][] = [[-5, 17.5, 10], [0, 18.5, 11], [5, 17.5, 10], [10, 18.5, 11], [13, 17.5, 10]];
    for (let i = 0; i < capSpots.length; i++) {
      const [cx, cy, csc] = capSpots[i];
      plumeSpots.push([cx, cy, FIRE_Z, csc, 0.65, 0.62, 0.60, 0.68, 0.4 + i * 0.6]);
    }
    for (let i = 0; i < plumeSpots.length; i++) {
      const [mx, my, mz, sc, op, tr, tg, tb, rp] = plumeSpots[i];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(tr, tg, tb), transparent: true, opacity: op, depthWrite: false, fog: false }));
      sp.scale.setScalar(sc);
      sp.position.set(mx, my, mz);
      sp.renderOrder = 10;
      sp.layers.set(NOINK);
      R.add(sp); this.smokePuffs.push(sp);
      this.smokeBase.push({ x: mx, y: my, z: mz, ph: i * 1.7, sc, op, rp });
    }
    // Fire glow stacks at the four fire bases (S12 only): amber halo +
    // orange core, additive, drawn after the treeline like the plume.
    const glowSpots: [number, number, number, number, number][] = [];
    for (const [fx, halo, core] of FIRES) {
      glowSpots.push([fx, 0.7, FIRE_Z, halo, 0.35]);
      glowSpots.push([fx, 0.9, FIRE_Z, core, 0.7]);
    }
    for (let i = 0; i < glowSpots.length; i++) {
      const [gx, gy, gz, gsc, gop] = glowSpots[i];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: gop, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.scale.setScalar(gsc);
      sp.position.set(gx, gy, gz);
      sp.renderOrder = 10;
      sp.layers.set(NOINK);
      R.add(sp); this.fireGlow.push(sp);
      this.fireBase.push({ x: gx, y: gy, z: gz, ph: i * 2.3, sc: gsc, op: gop });
    }
    // Flame tongues: 2-3 small bright sprites at each fire base,
    // flickering in update(). At this distance they read as licking
    // flames. [fireX, tongues, tongueScale], middle tongue tallest.
    // Ricks fix item 6: the tongues grow (0.9-1.4 -> 1.6-2.4) so the
    // flames, not the glow orbs, are what reads as fire.
    const flameSpots: [number, number, number, number][] = [];
    const flameFires: [number, number, number][] = [[-6, 3, 1.6], [-1, 3, 1.9], [4.4, 4, 2.4], [9.5, 3, 1.6]];
    for (const [fx, count, fsc] of flameFires) {
      for (let j = 0; j < count; j++) {
        const off = (j - (count - 1) / 2) * 0.5;
        const sc = fsc * (j === 1 ? 1.4 : 1.0);
        flameSpots.push([fx + off, 1.0 + (j % 2) * 0.15, FIRE_Z, sc]);
      }
    }
    for (let i = 0; i < flameSpots.length; i++) {
      const [fx, fy, fz, fsc] = flameSpots[i];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.scale.set(fsc * 0.7, fsc, 1);
      sp.position.set(fx, fy, fz);
      sp.renderOrder = 10;
      sp.layers.set(NOINK);
      R.add(sp); this.flames.push(sp);
      this.flameBase.push({ x: fx, y: fy, z: fz, ph: i * 2.1, sc: fsc });
    }
    // Scorched ground: one dark patch lying on the mud under each fire.
    for (const [fx, , , psx, psy] of FIRES) {
      const patch = new THREE.Mesh(new THREE.CircleGeometry(2.0, 24),
        new THREE.MeshBasicMaterial({ map: scorchTex, transparent: true, opacity: 0.85, depthWrite: false }));
      patch.rotation.x = -Math.PI / 2;
      patch.scale.set(psx, psy, 1);
      patch.position.set(fx, 0.06, FIRE_Z);
      patch.layers.set(NOINK);
      R.add(patch);
      this.charPatches.push(patch);
    }
    // Orange spill: one additive warm ellipse lying flat on the mud in
    // front of each fire (toward the camera), so the mud below the fires
    // measures clearly orange above the far mud. Fix round 2: the
    // point-light spill alone was not measurable (R-B 41-78 vs far mud
    // 67), so the spill is painted on as well as lit.
    const spillTex = ctex("fireSpill", 128, 128, (cg) => {
      const gr = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,140,50,0.85)"); gr.addColorStop(0.5, "rgba(255,110,30,0.4)"); gr.addColorStop(1, "rgba(255,90,20,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 128, 128);
    });
    for (const [fx] of FIRES) {
      const spill = new THREE.Mesh(new THREE.CircleGeometry(2.0, 24),
        new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
      spill.rotation.x = -Math.PI / 2;
      spill.scale.set(2.6, 1.4, 1);
      spill.position.set(fx, 0.07, FIRE_Z + 5);
      spill.layers.set(NOINK);
      R.add(spill);
      this.fireSpill.push(spill);
    }
    // Ricks fix item 12: ONE volumetric light shaft over the hero fire
    // (S12 only): a tall narrow gradient sprite leaning with the low dusk
    // sun, so the fire's light has a visible beam in the smoke. Ricks
    // night shots always carry one warm shaft against the cold background.
    const shaftTex = ctex("fireShaft", 64, 256, (cg) => {
      const gr = cg.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "rgba(255,190,110,0.55)"); gr.addColorStop(0.55, "rgba(255,160,80,0.22)"); gr.addColorStop(1, "rgba(255,140,60,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 64, 256);
      // soften the vertical edges so the beam has no hard sides
      const side = cg.createLinearGradient(0, 0, 64, 0);
      side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.25, "rgba(0,0,0,0)"); side.addColorStop(0.75, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
      cg.globalCompositeOperation = "destination-out";
      cg.fillStyle = side; cg.fillRect(0, 0, 64, 256);
      cg.globalCompositeOperation = "source-over";
    });
    this.shaft = new THREE.Sprite(new THREE.SpriteMaterial({ map: shaftTex, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.shaft.scale.set(3, 24, 1);
    this.shaft.position.set(4.4, 10, -34);
    this.shaft.renderOrder = 9;
    this.shaft.layers.set(NOINK);
    R.add(this.shaft);

    // ---- DUST MOTES (S08 only): soft pale motes drifting over the museum
    // drawer, so the tag shot has air in it. Same soft-sprite pattern as
    // the smoke puffs: no edges, ever. ----
    const moteTex = ctex("moteSoftMarsh", 64, 64, (cg) => {
      const gr = cg.createRadialGradient(32, 32, 1, 32, 32, 32);
      gr.addColorStop(0, "rgba(240,230,200,0.9)"); gr.addColorStop(0.5, "rgba(240,230,200,0.35)"); gr.addColorStop(1, "rgba(240,230,200,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 64, 64);
    });
    const mr = rng(SEED + 99);
    for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: moteTex, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.scale.setScalar(0.06);
      sp.frustumCulled = false; sp.layers.set(NOINK);
      R.add(sp); this.motes.push(sp);
      this.motesBase.push({ x: -25.6 + mr() * 1.2, y: 0.2 + mr() * 1.0, z: 11.4 + mr() * 1.2, ph: mr() * 6.28 });
    }

    // ---- MORNING MIST (dawn shots only): flat discs lying just above the
    // water near the bird, so the dawn marsh breathes. ----
    for (let i = 0; i < 4; i++) {
      const vr = rng(SEED + 110 + i);
      const mp = new THREE.Mesh(new THREE.CircleGeometry(1, 24),
        new THREE.MeshBasicMaterial({ color: "#D8E0D8", transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }));
      mp.rotation.x = -Math.PI / 2;
      mp.scale.set(4 + vr() * 2, 3 + vr() * 1.5, 1);
      mp.position.set(-6 + vr() * 12, 0.12 + i * 0.05, -8 + vr() * 10);
      mp.layers.set(NOINK);
      R.add(mp); this.vapourDiscs.push(mp); this.vapourBase.push({ x: mp.position.x, y: mp.position.y, z: mp.position.z, ph: i * 2.1 });
    }

    // ---- ATMOSPHERIC HAZE: big soft sprites lying in the flat zones, so
    // no zone stays a dead flat. Coloured per phase in update(). ----
    const hazeTex = ctex("hazeMarsh", 128, 128, (cg) => {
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
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, color: new THREE.Color(0.55, 0.42, 0.48), transparent: true, opacity: op, depthWrite: false, fog: false }));
      sp.scale.setScalar(sc);
      sp.position.set(hx, hy, hz);
      sp.layers.set(NOINK);
      R.add(sp); this.hazeSprites.push(sp); this.hazeBase.push({ x: hx, y: hy, z: hz, ph: i * 1.9, sc, op });
    }

    // ---- CLOUD SHADOW (Ricks fix item 13): one big soft dark ellipse
    // drifting across the marsh, so every wide shot has a clearly moving
    // background element (a slow shadow sweeping the mud and water). It
    // crosses the whole marsh in ~42 s and wraps. ----
    const shadowTex = ctex("cloudShadow", 256, 256, (cg) => {
      const gr = cg.createRadialGradient(128, 128, 8, 128, 128, 128);
      gr.addColorStop(0, "rgba(0,0,0,0.32)"); gr.addColorStop(0.6, "rgba(0,0,0,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
    });
    this.cloudShadow = new THREE.Mesh(new THREE.CircleGeometry(9, 32),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }));
    this.cloudShadow.rotation.x = -Math.PI / 2;
    this.cloudShadow.scale.set(1.4, 1, 1);
    this.cloudShadow.position.set(-25, 0.08, -4);
    this.cloudShadow.layers.set(NOINK);
    R.add(this.cloudShadow);

    // ---- FOREGROUND REEDS: one camera-relative clump per shot, at a
    // bottom corner, so every wide shot has a foreground layer framing
    // the scene. Two groups (left + right); update() shows the side that
    // fits the shot and hides the other, so the reeds never cover the
    // character or the subtitle word (subtitle sits at ~72% height; the
    // reed tops stay below ~85%). ----
    const mkFgReeds = (seed: number) => {
      const g = new THREE.Group();
      const fr = rng(seed);
      for (let i = 0; i < 9; i++) {
        const h = 1.6 + fr() * 0.8;
        const blade = new THREE.Mesh(BLADE_GEO, this.reedMat);
        blade.position.set((fr() - 0.5) * 1.1, 0, (fr() - 0.5) * 0.5);
        blade.scale.set(1.4 + fr() * 0.8, h, 1.4 + fr() * 0.8);
        blade.rotation.set((fr() - 0.5) * 0.2, fr() * 6.28, (fr() - 0.5) * 0.2);
        blade.castShadow = true;
        g.add(blade);
      }
      g.visible = false;
      g.layers.set(NOINK);
      R.add(g);
      return g;
    };
    this.fgL = mkFgReeds(SEED + 400);
    this.fgR = mkFgReeds(SEED + 401);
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
  private flyActor(i: number) { while (this.flyActors.length <= i) this.flyActors.push(new Actor(this.root, FLY_BODY)); return this.flyActors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], phase = s.light, L = LIGHTS[phase];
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
    // Ricks fix item 1: the fill light was OFF (intensity 0), leaving every
    // shaded surface to fall to black. It now lifts from the camera side
    // with a cool per-phase colour, so shadows stay coloured, never dead.
    this.fill.intensity = L.fillI;
    this.fill.color.set(L.fillCol);
    this.fill.position.copy(cam.position);
    this.fill.target.position.copy(focus);
    // Ricks fix item 3: the rim light sits behind the subject (opposite
    // the camera, lifted 40 m), catching the edges of the bird, the reeds
    // and the mud ridges against the dark treeline.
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
    // ---- sky, fog, sun disc / halo, clouds, treeline ----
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
    const haloDeg = phase === "dusk" ? 30 : phase === "grey" ? 8 : phase === "day" ? 18 : 24;
    this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(haloDeg)));
    const haloK = phase === "dusk" ? 1.5 : phase === "grey" ? 0.5 : phase === "day" ? 1.0 : 1.3;
    (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(haloK);
    const cloudScalar: Record<Phase, number> = { dawn: 0.95, day: 1.0, dusk: 0.9, grey: 0.7 };
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      const base = this.cloudBase[i];
      // Ricks fix items 13 and 15: clouds drift twice as fast, and each
      // shot shifts the whole sky by id * 3 m, so no two shots share the
      // identical cloud layout.
      m.position.set(base.x + t * 3 + id * 3, base.y, base.z);
      if (m.position.x > 750) m.position.x -= 1500;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[phase][i % 4];
      mat.color.setScalar(cloudScalar[phase]);
      mat.opacity = base.op * (0.85 + 0.15 * Math.sin(id * 1.7 + i * 0.3));
    }
    // Painted treeline swaps palette per phase (same geometry).
    const tm = this.treelineMaps[phase];
    (this.treelineNear.material as THREE.MeshBasicMaterial).map = tm.near;
    (this.treelineFar.material as THREE.MeshBasicMaterial).map = tm.far;
    // Batch 6 fix 2026-12-07: the real trees and the geometry ridge
    // take their per-phase colours here (same values as the treeline
    // palettes in the constructor: canopy = near[0], ridge =
    // mountain[0]). The flood plane shows only in the failing
    // low-camera shots (B01/B05/B06/B07/B12), where a low camera looks
    // ACROSS the mud; its tint is the per-phase sky-reflection colour,
    // so the flood reads warm at dawn/dusk and pale blue at day.
    const ridgeCol: Record<Phase, string> = { dawn: "#8a9a90", day: "#8aa8b8", dusk: "#a88a8a", grey: "#8a94a0" };
    this.ridgeMat.color.set(ridgeCol[phase]);
    const canopyCol: Record<Phase, string> = { dawn: "#2e3a24", day: "#24301e", dusk: "#2c2214", grey: "#22262a" };
    this.treeCanopyMat.color.set(canopyCol[phase]);
    const floodTint: Record<Phase, string> = { dawn: "#f0d8c0", day: "#d8e0e8", dusk: "#f0b070", grey: "#c8ccd4" };
    this.floodMat.color.set(floodTint[phase]);
    this.floodPlane.visible = id === 1 || id === 5 || id === 6 || id === 7 || id === 12;
    // ---- water: colour per phase, ripple offset drifts, glints move ----
    untone(K.water.mid, this.waterMat.color);
    untone(K.water.far, this.pondMat.color);
    untone(K.water.near, this.channelMat.color);
    // Batch 4 fix: the sky-reflection plane takes the per-phase sky
    // horizon colour (LOOK sky stop 0) and shows in every shot except
    // the B10 photo card. The gradient texture fades it to transparent
    // toward the camera, so the far water reflects the sky and the
    // foreground water stays dark.
    // Batch 6 fix 2026-12-07, NEW approach: the gradient plane itself
    // is the flat-slab culprit (it hides the ripple texture under a
    // smooth pale wash, and its 80x60 footprint reads as a slab). It
    // is now OFF in the failing shots, where the flood plane + the
    // textured water carry the reflection instead. It STAYS in the
    // passing controls (B02/B04/B08/B11) so their exact look does not
    // change; B10 never had it.
    (this.skyReflect.material as THREE.MeshBasicMaterial).color.set(K.sky.c[0]);
    this.skyReflect.visible = id === 2 || id === 4 || id === 8 || id === 11;
    // Ricks fix item 1: an emissive floor on every water surface, so the
    // ponds and channels keep a visible colour (sky reflection) and never
    // fall to pure black rectangles, even at a low dusk sun.
    this.waterMat.emissive.copy(this.waterMat.color).multiplyScalar(0.25);
    this.pondMat.emissive.copy(this.pondMat.color).multiplyScalar(0.4);
    this.channelMat.emissive.copy(this.channelMat.color).multiplyScalar(0.3);
    // Ricks fix item 13: the water shimmer drifts faster, so the surface
    // visibly moves within a shot.
    this.waterTex.offset.set(t * 0.008, t * 0.005);
    for (const gl of this.waterGlints) {
      const base = (gl.userData.base as number) ?? 0.15;
      const ph = (gl.userData.ph as number) ?? 0;
      const bx = (gl.userData.bx as number) ?? gl.position.x;
      const bz = (gl.userData.bz as number) ?? gl.position.z;
      gl.position.x = bx + Math.sin(t * 0.10 + ph) * 0.8;
      gl.position.z = bz + Math.cos(t * 0.08 + ph) * 0.6;
      (gl.material as THREE.MeshBasicMaterial).opacity = base * (0.75 + 0.25 * Math.sin(t * 0.6 + ph));
      (gl.material as THREE.MeshBasicMaterial).color.set(K.water.glint);
    }
    // ripple ring follows the bird (story.ts birdPos) and throbs on
    // the beat; the boat ring breathes slowly under the hull.
    // 12-shot rebuild 2026-12-07: the ring sits at the bird's ground
    // position (x and z, not just z) and shows only in the water shots
    // (B02 walk, B04 track, B05 forage, B07 flock); the other shots have
    // no bird in the water, so a ring at the origin would be a stray
    // pale circle on the mud.
    // Batch 6 fix 2026-12-07 (wowo 14:28, B05 "lah ini ngapain"): the
    // ring sat at the FEET on dry mud, reading as a white halo, while
    // the beak pecked at nothing. In B05 the ring now sits at the
    // BEAK's ground position (0.49, 0.27: the beak tip at full peck is
    // canvas [550,860], 0.54 m screen-right of the bird anchor, and the
    // B05 camera's right vector is ~(0.90,0,-0.435), so the beak's
    // ground projection is (0.49, 0, 0.27)), at y 0.065 (above the
    // flood plane at y 0.06), and it throbs on the PECK phase (k = 1 at
    // f540, the beak in the water), not on the music beat. The bird
    // pecks in the flood water, and the ripple is where the beak dips.
    // B05v2 (wowo 2026-12-07 15:08): the beak ground moves to
    // (0.68, 0.17) at the dip (beak tip canvas (650,945)) and
    // (0.62, 0.20) at the search (canvas (620,780)); the ring lerps
    // between them with the dip phase and fades in only as the beak
    // reaches the water. It also gets renderOrder 2: the batch 6 ring
    // drew UNDER the flood plane (renderOrder 1, 92% opaque) and was
    // invisible in the still, which is why the scorer found no ring at
    // the beak. The leg ring (legRing, B05 only) sits at the wading
    // legs so the legs read as standing IN the water.
    const beat = beatPulse(t) * ijenTune.beatPulseK;
    const bp = birdPos(f);
    if (id === 5) {
      const ph = foragePhase(f);
      const k = (1 - Math.cos(ph * Math.PI * 2)) / 2;
      this.rippleRing.position.set(0.62 + 0.06 * k, 0.065, 0.20 - 0.03 * k);
      this.rippleRing.scale.setScalar(0.7 + 0.5 * k);
      (this.rippleRing.material as THREE.MeshBasicMaterial).opacity = 0.05 + 0.21 * k;
      this.rippleRing.renderOrder = 2;
      this.legRing.visible = true;
      this.legRing.scale.setScalar(0.9 + 0.1 * Math.sin(t * 1.8));
      (this.legRing.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.05 * Math.sin(t * 1.8);
    } else {
      this.legRing.visible = false;
      this.rippleRing.renderOrder = 0;
      this.rippleRing.position.set(bp[0], 0.055, bp[2]);
      const ringS = 1 + 0.15 * Math.sin(t * 1.8) + 0.2 * beat;
      this.rippleRing.scale.setScalar(ringS);
      (this.rippleRing.material as THREE.MeshBasicMaterial).opacity = 0.16 + 0.08 * beat;
    }
    this.rippleRing.visible = id === 2 || id === 4 || id === 5 || id === 7;
    this.boatRing.scale.setScalar(1 + 0.06 * Math.sin(t * 0.5));
    // ---- reeds sway visibly, never frozen (Ricks fix item 13: sway
    // doubled, so the reed beds read as moving within a shot) ----
    for (const rc of this.reedClumps) {
      rc.g.rotation.z = Math.sin(t * 0.9 + rc.ph) * 0.05;
      rc.g.rotation.x = Math.cos(t * 0.7 + rc.ph) * 0.035;
    }
    // ---- boat bobs on the water (Ricks fix item 13: bigger, visible) ----
    this.boat.position.y = 0.02 + Math.sin(t * 0.5) * 0.05;
    this.boat.rotation.z = Math.sin(t * 0.4) * 0.025;
    this.boat.rotation.x = Math.sin(t * 0.33 + 1) * 0.02;
    this.boat2.position.y = 0.02 + Math.sin(t * 0.45 + 2) * 0.04;
    this.boat2.rotation.z = Math.sin(t * 0.38 + 1) * 0.02;
    // ---- fire smoke plume: NO SHOT in the 12-shot board. The fire
    // code stays untouched (wowo approved the S12 fire style; reuse it
    // if a fire shot returns), but smokeOn is false so B12 (new id 12,
    // the sunset pull-out) never displays the forest fire. ----
    const smokeOn = false;
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const sp = this.smokePuffs[i], base = this.smokeBase[i];
      sp.visible = smokeOn;
      // Ricks fix item 13: the smoke rises faster (0.5 m/s), so the plume
      // visibly billows within the shot.
      const rise = (t * 0.5 + base.rp) % 2.0;
      const x = base.x + Math.sin(t * 0.15 + base.ph) * 0.8;
      sp.position.set(x, base.y + rise + Math.sin(t * 0.4 + base.ph) * 0.3, base.z);
      (sp.material as THREE.SpriteMaterial).opacity = base.op + 0.03 * Math.sin(t * 0.5 + base.ph);
    }
    for (let i = 0; i < this.fireGlow.length; i++) {
      const sp = this.fireGlow[i], base = this.fireBase[i];
      sp.visible = smokeOn;
      (sp.material as THREE.SpriteMaterial).opacity = base.op + 0.1 * Math.sin(t * 1.3 + base.ph);
    }
    for (let i = 0; i < this.flames.length; i++) {
      const sp = this.flames[i], base = this.flameBase[i];
      sp.visible = smokeOn;
      const fl = 0.75 + 0.25 * Math.sin(t * 7 + base.ph) * Math.sin(t * 3.1 + base.ph);
      (sp.material as THREE.SpriteMaterial).opacity = 0.55 + 0.35 * fl;
      sp.scale.set(base.sc * 0.7, base.sc * (0.85 + 0.3 * fl), 1);
    }
    for (const cp of this.charPatches) cp.visible = smokeOn;
    for (const fs of this.fireSpill) fs.visible = smokeOn;
    // Ricks fix items 6 and 12: the fire point light flickers over the hero
    // fire (S12 only), spilling orange onto the mud and reeds; the light
    // shaft stands over it. Fix round 2: the spill was not measurable
    // (120 cd), so the light rises to 220 cd and the spill patches above
    // paint the orange on the mud as well.
    this.fireLight.visible = smokeOn;
    if (smokeOn) {
      this.fireLight.position.set(4.4, 1.5, -33);
      this.fireLight.intensity = 220 + 60 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
    } else {
      this.fireLight.intensity = 0;
    }
    this.shaft.visible = smokeOn;
    if (smokeOn) (this.shaft.material as THREE.SpriteMaterial).opacity = 0.6 + 0.15 * Math.sin(t * 0.9);
    // 12-shot rebuild 2026-12-07: hide the S07 clumps for B02, B04, B05
    // and B11. They sit at (1.5, 2.8) and (-0.7, 2.2), and the s07L clump
    // lies directly on the B02 and B04 sight lines (the B02 camera to
    // bird line passes through x -0.73 at z 2.2, the clump centre is
    // x -0.7; at ~3 m from the camera it spans ~54 percent of frame
    // width, hiding ~80 percent of the bird in B02 and half of it in
    // B04) and on the B11 silhouette sight line. The old comment claimed
    // they never cross the bird in B03; that was old shot numbering and
    // is wrong for the 12-shot board.
    const s07Hide = id === 2 || id === 4 || id === 5 || id === 11;
    this.s07R.visible = !s07Hide;
    this.s07L.visible = !s07Hide;
    // B05v2 reeds (wowo 2026-12-07 15:08): the two new clumps show ONLY
    // in B05, so no other shot's reeds change.
    this.b05ReedsL.visible = id === 5;
    this.b05ReedsBack.visible = id === 5;
    // B12 foreground fill (wowo 2026-12-07 15:31, batch 8): the three
    // foreground reed clumps + two near-field channel discs show ONLY in
    // B12, so no other shot's foreground or water changes.
    this.b12ReedsA.visible = id === 12;
    this.b12ReedsB.visible = id === 12;
    this.b12ReedsC.visible = id === 12;
    this.b12ChanL.visible = id === 12;
    this.b12ChanR.visible = id === 12;
    // ---- dust motes: NO SHOT in the 12-shot board (they belonged to
    // the old S08 drawer). The motes code stays; motesOn is false so
    // B08 (new id 8, the excavator) never shows drawer dust. ----
    const fallH = 1.2;
    const motesOn = false;
    for (let i = 0; i < this.motesBase.length; i++) {
      const sp = this.motes[i], a = this.motesBase[i];
      sp.visible = motesOn;
      const y = fallH - ((t * 0.5 + a.ph) % fallH);
      const x = a.x + Math.sin(t * 0.5 + a.ph) * 0.4;
      sp.position.set(x, Math.max(0.15, y), a.z);
      (sp.material as THREE.SpriteMaterial).opacity = 0.18 + 0.07 * Math.sin(t * 1.3 + a.ph * 2.1);
    }
    // ---- morning mist on the water (dawn shots only) ----
    const vapOn = phase === "dawn";
    for (let i = 0; i < this.vapourDiscs.length; i++) {
      const mp = this.vapourDiscs[i], base = this.vapourBase[i];
      mp.visible = vapOn;
      const x = base.x + Math.sin(t * 0.2 + base.ph) * 4.5;
      mp.position.set(x, base.y + Math.sin(t * 0.3 + base.ph) * 0.08, base.z);
      (mp.material as THREE.MeshBasicMaterial).opacity = 0.09 + 0.03 * Math.sin(t * 0.4 + base.ph);
    }
    // ---- atmospheric haze: coloured per phase, opacity x tune.hazeK ----
    const hazeCol: Record<Phase, [number, number, number]> = {
      dawn: [0.55, 0.42, 0.48], day: [0.7, 0.75, 0.85], dusk: [0.7, 0.45, 0.3], grey: [0.5, 0.55, 0.62],
    };
    for (let i = 0; i < this.hazeSprites.length; i++) {
      const sp = this.hazeSprites[i], base = this.hazeBase[i];
      (sp.material as THREE.SpriteMaterial).color.setRGB(...hazeCol[phase]);
      (sp.material as THREE.SpriteMaterial).opacity = base.op * ijenTune.hazeK * (0.9 + 0.1 * Math.sin(t * 0.2 + base.ph));
      sp.position.set(base.x + Math.sin(t * 0.1 + base.ph) * 3, base.y, base.z);
    }
    // ---- cloud shadow (Ricks fix item 13): drifts across the marsh on a
    // slow 84 s sine, so it sweeps the mud and water and turns back without
    // a visible wrap pop. Hidden in B10 (the photo card, no 3D world).
    this.cloudShadow.visible = id !== 10;
    this.cloudShadow.position.x = 25 * Math.sin((t * 2 * Math.PI) / 84);
    this.cloudShadow.position.z = -4 + Math.sin(t * 0.05) * 6;
    // ---- 12-shot board builds: the excavator shows in B08 only, the
    // huts in B09 only, the sun path in B11/B12 only. They are built
    // once in the constructor and gated here, so no other shot ever
    // catches a stray machine, hut or glow on the water. The sun path
    // shimmers gently (opacity breathes with the beat).
    this.excavator.visible = id === 8;
    this.huts.visible = id === 9;
    // Batch 5 fix 2026-12-07: the MAIN mud disc shrinks per shot. In the
    // wide water shots (B01 establishing, B05 forage, B06 fly, B07 flock,
    // B12 pull-out) it is 0.55 (r 5.2, far edge z -6.2), so the wetland
    // reads as reflective water with reeds instead of a mudflat: the
    // water plane and the sky-reflection gradient show in the foreground
    // where the orange disc used to be. Every bird placement still sits
    // on the shrunk disc (B02/B04 walk max 3.35 m, B05 forage 1.5 m, B07
    // birds max 4.12 m from (0,-1), all under 5.2 m), and the reed ring
    // (r 2.8-4.2) stays on it. Scale 1 everywhere else: B02/B04 walk on
    // it, B03 keeps its background, B08/B09/B11 keep their framing.
    // The disc is a CircleGeometry rotated flat, so a uniform scale
    // shrinks its radius without touching its y (0.045).
    this.mudMain.scale.setScalar(id === 1 || id === 5 || id === 6 || id === 7 || id === 12 ? 0.55 : 1);
    this.sunPath.visible = id === 11 || id === 12;
    if (this.sunPath.visible) {
      (this.sunPath.material as THREE.MeshBasicMaterial).opacity = 0.5 + 0.08 * Math.sin(t * 0.8) + 0.05 * beat;
      // Batch 5 fix 2026-12-07: the sun path is repositioned per shot.
      // For B12 it sits at (0, 0.03, -16) with scale (3, 18, 1), so it
      // spans z -25..-7, fully on the water past the shrunk disc edge
      // (z -6.2) and above the channels (y 0.02, no coplanar z-fight).
      // The old path spanned z -24.5..0.5, and the disc (y 0.045) hid
      // its near half, so it straddled the mud/water boundary as a pale
      // wedge. For B11 the original position/scale are restored every
      // frame, so the passing silhouette shot is untouched.
      if (id === 12) {
        this.sunPath.position.set(0, 0.03, -16);
        this.sunPath.scale.set(3, 18, 1);
      } else {
        this.sunPath.position.set(0, 0.02, -12);
        this.sunPath.scale.set(3, 25, 1);
      }
    }
    // ---- foreground reeds: one camera-relative clump per shot, at a
    // bottom corner, top edge below ~85% frame height. Hidden in the
    // close-up (B03 face), the photo card (B10, no 3D world) and the
    // B11 silhouette (the bird must read clean against the sun).
    // 12-shot rebuild 2026-12-07: sides alternate per shot so no two
    // adjacent shots share the same corner; the thin treatment (further
    // out, smaller, so the bird stays clear) applies where the bird is
    // close to the camera (B02 walk, B04 track, B05 forage, B07 flock)
    // and, since batch 5, where the fg wall was a big dark mass
    // (B08, B09, B12).
    // Batch 4 fix: B02 is "R" (the bird walks left of centre, so reeds
    // on the right clear it; "L" put the clump on the bird's sight line)
    // and B08 is "L" (the "R" clump sat exactly on the camera to
    // excavator sight line, x 9.67 vs the line's 9.79 at z 0.68, hiding
    // the machine; the left clump is well clear of the line).
    // Batch 5 fix 2026-12-07: B09 is "R" (the "L" wall hid two of the
    // three huts at f1125: only one hut peeked out at the left edge,
    // the other two behind the wall; the right wall is clear of the
    // huts' sight line). The thin treatment (further out, smaller)
    // now also applies to B08, B09 and B12, whose fg walls were big
    // dark masses ~25-30 percent of frame width in the batch 4 stills.
    // Batch 6 fix 2026-12-07: B01 joins fgThin (it was the only wide
    // shot still on the 1.3 scale, and its left fg reed wall read as a
    // soft green smear over ~30% of the frame). Now 0.64, further out.
    // Retention fix 2026-12-07 14:00: B01 is "L" (the "R" clump would
    // land on the new foreground bird: at the low B01 camera the clump
    // sits at ~(0.97, 0, 4.6), only 0.6 m from the bird at (0.8, 0, 4),
    // and would hide it; the left clump is clear of the bird).
    const fgSide: Record<number, "L" | "R"> = { 1: "L", 2: "R", 4: "R", 5: "L", 6: "R", 7: "L", 8: "L", 9: "R", 11: "R", 12: "L" };
    const fgThin = id === 1 || id === 2 || id === 4 || id === 5 || id === 7 || id === 8 || id === 9 || id === 12;
    const fgLat = fgThin ? 0.30 : 0.22;
    const fgSideSel = fgSide[id] ?? "R";
    // Batch 9 fix 2026-12-07 (wowo 16:47-48): the fg reeds are
    // WORLD-LOCKED. The old code recomputed the clump position every
    // frame from the LIVE camera, so the clump travelled with the camera:
    // it stayed glued to the same screen spot through the B01 push-in
    // and slid along with the B04 tracking and the B12 pull-out. The
    // position is now computed ONCE per shot from the shot's MID-frame
    // camera and frozen in fgFrozenPos (recomputed only when the shot id
    // changes), so the camera moves past the reeds with real parallax.
    // The mid frame is the frame every scored still is rendered at, so
    // at the still frame the live camera EQUALS the mid camera and the
    // clump sits in exactly the same place: the stills are
    // pixel-identical (verified by projection before/after,
    // proj_trulekjawa.py). Only the POSITION freezes: the per-shot side,
    // the thin scale and the sway below stay live.
    if (this.fgFrozenId !== id) {
      const mid = camAt(id, (s.a + s.b) / 2);
      const midFwd = V(mid.look[0] - mid.pos[0], 0, mid.look[2] - mid.pos[2]).normalize();
      const midRgt = new THREE.Vector3().crossVectors(midFwd, V(0, 1, 0)).normalize();
      const midDist = THREE.MathUtils.clamp((fgThin ? 3.0 : 2.2) * mid.pos[1], fgThin ? 4.5 : 3.0, fgThin ? 7.0 : 6.0);
      this.fgFrozenPos.set(mid.pos[0], 0, mid.pos[2])
        .addScaledVector(midFwd, midDist)
        .addScaledVector(midRgt, fgSideSel === "R" ? midDist * fgLat : -midDist * fgLat);
      this.fgFrozenId = id;
    }
    const fgMesh = fgSideSel === "R" ? this.fgR : this.fgL;
    const fgHide = fgSideSel === "R" ? this.fgL : this.fgR;
    const fgOff = id === 3 || id === 10 || id === 11;
    fgMesh.visible = !fgOff; fgHide.visible = false;
    fgMesh.position.copy(this.fgFrozenPos);
    // Ricks fix item 4: the foreground layer is BIG now (scale 1.3, blades
    // 2.1-3.1 m), so the foreground reads as a large soft layer at the
    // bottom of every wide shot; the thin shots keep the fix2 scale.
    fgMesh.scale.set(fgThin ? 0.64 : 1.3, fgThin ? 0.65 : 1.3, fgThin ? 0.64 : 1.3);
    fgMesh.rotation.z = Math.sin(t * 0.9 + id) * 0.02;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tintMap: Record<Phase, string> = { dawn: "#ffcf9e", day: "#fff0d8", dusk: "#ffb070", grey: "#c8d0d8" };
    const tint = tintMap[phase];
    let ai = 0, aj = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      // Flying birds use the landscape FLY_BODY billboard (their own
      // actor pool, selected by Place.geo === "fly"); every other bird
      // uses the portrait BODY billboard. The two pools never share an
      // Actor, because an Actor's geometry is fixed at construction.
      const a = p.geo === "fly" ? this.flyActor(aj++) : this.actor(ai++);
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
    for (let j = aj; j < this.flyActors.length; j++) this.flyActors[j].mesh.visible = false;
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
