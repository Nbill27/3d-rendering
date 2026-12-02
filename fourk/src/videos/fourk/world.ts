// The 4K Indonesian town diorama as one three.js scene: cracked asphalt road, sidewalks,
// shophouses with the 4K television, service office with counter + queue rail +
// announcement board, market stalls with striped awnings + price tag boards, town square
// (alun-alun) with the PROGRAM BERHASIL banner on its terracotta wall, houses, laundry
// lines, street lamps, shade trees, hot midday sky. NO GLB props anywhere: every element is
// built from code (boxGeometry, cylinders, canvas-painted textures). update(id, f, camera)
// poses everything for shot `id` at frame f (pure function of id + f). Deterministic seeded
// layout (seed 20261202). Wind blows +x. No fire, no smoke, no charred ground anywhere.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, roofHD, planksHD, rng } from "./paint";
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

/** cracked asphalt: sun-bleached mid-grey base, speckles, thin cracks, bright markings.
 * (Was #4A4A4E, which rendered at ~41 luminance and read as a void: the two-tone shade path +
 * Neutral tone-map toe crush dark mid-tones, so the base must be much lighter.) */
const asphaltTex = () => ctex("asphalt4K2", 1024, 1024, (g, r) => {
  g.fillStyle = "#8E8E94"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = ["#9A9AA0", "#7C7C84", "#A6A6AC", "#6A6A72"][Math.floor(r() * 4)];
    g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 4);
  }
  // faded repair patches (lighter, soft)
  for (let i = 0; i < 6; i++) {
    g.fillStyle = "rgba(158,158,166,0.30)";
    g.fillRect(r() * 900, r() * 900, 120 + r() * 140, 60 + r() * 60);
  }
  // wandering cracks, lighter and thinner than before
  for (let i = 0; i < 14; i++) {
    let x = r() * 1024, y = r() * 1024;
    g.strokeStyle = "rgba(70,70,78,0.75)"; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 220; y += (r() - 0.5) * 220; g.lineTo(x, y); }
    g.stroke();
  }
  // (no pothole blobs in the texture: at 4x repeat they render ~5 m wide and read as oil stains.
  // The hero potholes are the four dark discs placed on the road mesh instead.)
  // faded centre line dashes, brighter and wider
  g.fillStyle = "rgba(240,230,190,0.9)";
  for (let x = 0; x < 1024; x += 128) g.fillRect(x, 496, 80, 16);
  // edge lines along both sides of the road (continuous along x, repeat 4x)
  g.fillStyle = "rgba(235,230,210,0.75)";
  g.fillRect(0, 6, 1024, 10); g.fillRect(0, 1008, 1024, 10);
});

/** striped awning texture (red/white) */
const awningTex = (col: string) => ctex("awning" + col, 512, 256, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#F4F1EA" : col; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 220, 512, 36);
});

/** bold sign texture: background + centred lines of text */
const signTex = (key: string, w: number, h: number, bg: string, fg: string, lines: { t: string; px: number }[]) =>
  ctex(key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length;
    lines.forEach((ln, i) => {
      g.font = `900 ${ln.px}px Arial, sans-serif`;
      g.fillText(ln.t, w / 2, (h * (i + 0.5)) / n);
    });
  });

/** one cartoon tree as its own group (base at local 0,0,0) */
const mkTree = (kind: VegKind, h: number, seed: number) => {
  const b = new Batch();
  addVeg(b, kind, 0, 0, 0, h, seed, 0);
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
  private grassGreen: THREE.InstancedMesh; private grassDry: THREE.InstancedMesh;
  private grassBase: { x: number; z: number; ph: number; s: number }[] = [];
  private grassDryBase: { x: number; z: number; ph: number; s: number }[] = [];
  private tufts: THREE.InstancedMesh;
  private tuftBase: { x: number; z: number; ph: number; s: number }[] = [];
  private birds: THREE.Group[] = [];
  private laundry: THREE.Mesh[] = [];
  private laundryBase: number[] = [];
  private awnings: THREE.Mesh[] = [];
  private banner: THREE.Mesh | null = null;
  private flag: THREE.Mesh | null = null;
  // celebration dressing for the PROGRAM BERHASIL moment (shots 23-24 only, hidden elsewhere)
  private bunting: THREE.Mesh[] = [];
  private balloons: THREE.Group[] = [];
  private confetti: THREE.Mesh[] = [];
  private bannerGlow: THREE.Mesh | null = null;
  // fix-12 shot-27 gating: the x16 shade tree and the announcement board are hidden in
  // shot 27 only (see update()); they stay in every other shot.
  private tree16: THREE.Group | null = null;
  private board: THREE.Mesh | null = null;
  // fix-16 batch-6 road fill: cones, patches and debris for the bottom band of shots
  // 31-33 only (see update()); hidden elsewhere so the approved batches are unaffected.
  private fill3133: THREE.Group | null = null;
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
    const discTex = () => ctex("sunDisc4K", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHalo4K", 256, 256, (g) => {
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
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      dusk: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.dusk.cloud)),
    };
    for (let i = 0; i < 24; i++) {
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: grass verges + cracked asphalt road + sidewalks ----
    const b = new Batch();
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // cracked asphalt road: x -70..75, z -1..7 (texture repeats 4x along the street)
    const roadTex = asphaltTex();
    roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(4, 1);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(145, 8), new THREE.MeshLambertMaterial({ map: roadTex }));
    road.rotation.x = -Math.PI / 2; road.position.set(2.5, 0.02, 3); road.receiveShadow = true;
    R.add(road);
    // potholes with depth (Batch 2 fix: the flat black discs read as oil stains): a dark pit
    // disc + a lighter cracked rim ring + a sunlit inner disc offset toward the sun, so the
    // hole reads as a hollow with a broken edge instead of a flat black oval.
    // Kept off the narrator's standing spots (x -6..-4, z 2) so no disc sits at his heels.
    // (Batch 2 fix pass 2: the first pothole moved from x 4 to x 5.5. The shot-8 narrator
    // stands at (3, 2); at x 4 the pothole's rim was only 0.22 m from his feet and the low
    // camera made the dark disc read as if it were under his shoes. At x 5.5 he is 1.65 m
    // clear of the rim, and the pothole sits beside the SEDANG DIPERBAIKI sign instead.)
    const potPitM = new THREE.MeshLambertMaterial({ color: "#26262B" });
    const potRimM = new THREE.MeshLambertMaterial({ color: "#77777F" });
    const potInM = new THREE.MeshLambertMaterial({ color: "#3A3A42" });
    for (const [px, pz, pr] of [[5.5, 2.5, 0.7], [7, 4, 0.55], [10, 1.5, 0.8], [-9, 5, 0.5]] as const) {
      const pit = new THREE.Mesh(new THREE.CircleGeometry(pr, 20), potPitM);
      pit.rotation.x = -Math.PI / 2; pit.position.set(px, 0.04, pz); pit.receiveShadow = true;
      R.add(pit);
      const rim = new THREE.Mesh(new THREE.RingGeometry(pr * 0.92, pr * 1.28, 20), potRimM);
      rim.rotation.x = -Math.PI / 2; rim.position.set(px, 0.045, pz); rim.receiveShadow = true;
      R.add(rim);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(pr * 0.55, 16), potInM);
      inner.rotation.x = -Math.PI / 2; inner.position.set(px + pr * 0.18, 0.042, pz - pr * 0.12); inner.receiveShadow = true;
      R.add(inner);
    }
    // pedestrian crossing in front of the shops (x -8.5..-3.5): bright stripes break up the
    // lower frame in the batch-1 street shots and give the narrator a crossing to walk.
    const crossM = new THREE.MeshLambertMaterial({ color: "#DDD8C8" });
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 7.2), crossM);
      stripe.position.set(-8.5 + i, 0.035, 3.0); stripe.receiveShadow = true;
      R.add(stripe);
    }
    // light debris on the road (paper, leaves): small pale flecks for foreground life
    const debrisCols = ["#D8C890", "#C8D8A0", "#E8E0D0", "#D8B890"];
    const dr = rng(SEED + 777);
    for (let i = 0; i < 10; i++) {
      const dm = new THREE.MeshLambertMaterial({ color: debrisCols[i % 4] });
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.14 + dr() * 0.2, 0.02, 0.1 + dr() * 0.16), dm);
      d.position.set(-14 + dr() * 26, 0.03, -0.5 + dr() * 6.5); d.rotation.y = dr() * 3.14;
      R.add(d);
    }
    // (Fix 12: the bottom ~40% of shots 25-28 was plain empty road, over the 25% empty
    // maximum. Fill the near-road foreground (z 0..3, in front of the narrator's path at
    // z 2 and 1.5 m south of it, so no cone or patch ever covers a hero) with road-work
    // furniture that belongs here: traffic cones beside the SEDANG DIPERBAIKI sign and
    // the potholes, flat repair patches, and a few larger debris pieces. All built from
    // code; the cones are orange with a white band and a square base.)
    // (Fix 13: the fix-12 fill only moved the road share from ~31-37% to ~26-35% of the
    // frame, still over 25%. Add a second pedestrian crossing in front of the office
    // (x 12..17, same construction as the shop crossing) and three more cones; the pale
    // zebra stripes are the largest single foreground fill in the lower band.)
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 7.2), crossM);
      stripe.position.set(12 + i, 0.035, 3.0); stripe.receiveShadow = true;
      R.add(stripe);
    }
    const coneOrange = new THREE.MeshLambertMaterial({ color: "#E86A1C" });
    const coneWhite = new THREE.MeshLambertMaterial({ color: "#F4F1EA" });
    const coneBaseM = new THREE.MeshLambertMaterial({ color: "#3A3A3A" });
    for (const [cx, cz] of [[6.5, 0.5], [11, 1.5], [16, 0.5], [2, 0.5], [9, 0.5], [20, 0.5], [4, 0.5], [13, 0.5], [15, 1.5], [5.5, 0.5], [7.5, 0.5], [10.5, 0.5], [4, 3], [12, 3]] as const) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), coneBaseM);
      base.position.y = 0.025; base.castShadow = true; g.add(base);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 12), coneOrange);
      cone.position.y = 0.32; cone.castShadow = true; g.add(cone);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.12, 12), coneWhite);
      band.position.y = 0.32; g.add(band);
      g.position.set(cx, 0, cz); g.rotation.y = cx * 1.7;
      R.add(g);
    }
    const patchM = new THREE.MeshLambertMaterial({ color: "#6A6A72" });
    for (const [px, pz, pw, pd, ry] of [[2, 1, 1.6, 1.0, 0.1], [8, 3, 1.4, 1.2, -0.15], [14, 2, 1.8, 1.0, 0.05]] as const) {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.02, pd), patchM);
      patch.position.set(px, 0.03, pz); patch.rotation.y = ry; patch.receiveShadow = true;
      R.add(patch);
    }
    for (const [dx, dz, ds] of [[4, 0.5, 0.3], [9, 2.5, 0.36], [13, 1, 0.28], [1, 3, 0.32], [17, 2, 0.3], [20, 1, 0.26]] as const) {
      const dm = new THREE.MeshLambertMaterial({ color: debrisCols[Math.round(dx) % 4] });
      const d = new THREE.Mesh(new THREE.BoxGeometry(ds, 0.03, ds * 0.7), dm);
      d.position.set(dx, 0.035, dz); d.rotation.y = dx * 0.9;
      R.add(d);
    }
    // (Fix 16: the bottom ~40-45% of shots 31-33 is plain empty road. The tracking
    // cameras look down a narrow wedge (proj_fix16 fill map), so fill only reads where
    // it sits in the wedge: z 0.5..2, x near the narrator's path. Cones, flat repair
    // patches and larger debris pieces, all from code, same construction as the fix-12
    // fill. Gated to shots 31-33 in update(), so no approved shot sees them. All of
    // them sit at least 0.5 m south of the narrator's path (z 2) and of the worker's
    // path (z 3), so no piece ever covers a hero; pieces at sy > 0.8 sit below the
    // narrator's feet.)
    {
      const g = new THREE.Group();
      const mkCone = (cx: number, cz: number) => {
        const cg = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), coneBaseM);
        base.position.y = 0.025; base.castShadow = true; cg.add(base);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 12), coneOrange);
        cone.position.y = 0.32; cone.castShadow = true; cg.add(cone);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.12, 12), coneWhite);
        band.position.y = 0.32; cg.add(band);
        cg.position.set(cx, 0, cz); cg.rotation.y = cx * 1.7;
        g.add(cg);
      };
      for (const [cx, cz] of [[-27.5, 1.0], [-5.5, 1.0], [-3.5, 0.5], [-1.0, 1.0], [1.0, 1.5]] as const) mkCone(cx, cz);
      for (const [px, pz, pw, pd, ry] of [[-26.0, 1.0, 1.6, 1.0, 0.1], [-3.0, 1.0, 1.8, 1.0, -0.12], [0.5, 1.2, 1.4, 1.0, 0.05]] as const) {
        const patch = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.02, pd), patchM);
        patch.position.set(px, 0.03, pz); patch.rotation.y = ry; patch.receiveShadow = true;
        g.add(patch);
      }
      for (const [dx, dz, ds] of [[-27.0, 1.8, 0.34], [-4.5, 1.5, 0.3], [-2.0, 0.75, 0.36], [2.0, 2.0, 0.3]] as const) {
        const dm = new THREE.MeshLambertMaterial({ color: debrisCols[Math.round(Math.abs(dx)) % 4] });
        const d = new THREE.Mesh(new THREE.BoxGeometry(ds, 0.03, ds * 0.7), dm);
        d.position.set(dx, 0.035, dz); d.rotation.y = dx * 0.9;
        g.add(d);
      }
      R.add(g);
      this.fill3133 = g;
    }
    // sidewalks: north z 7..9.5, south z -3.5..-1
    const walkM = lam("walk", () => ({ color: "#B8B0A0" }));
    b.add(quadUp(-70, 75, 7, 9.5, 1, 1, 0.03), walkM);
    b.add(quadUp(-70, 75, -3.5, -1, 1, 1, 0.03), walkM);
    // distant tree line (background layer, low detail)
    const farR = rng(SEED + 5);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + farR() * 0.1, d = 130 + farR() * 60;
      const kind = farR() < 0.5 ? "tall" : "round", h = 12 + farR() * 8;
      const t = mkTree(kind, h, SEED + i);
      t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      R.add(t);
    }
    // layered hill silhouettes on the horizon (two layers of squashed spheres, bases below y 0)
    const hillM1 = new THREE.MeshLambertMaterial({ color: "#4a6a4a" });
    const hillM2 = new THREE.MeshLambertMaterial({ color: "#7a9a8a" });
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
    // trees: north deep band (z 24..48, behind the buildings) + south band (z -45..-8, behind the cameras)
    // plus fixed shade trees along the north sidewalk (x -26, -20, 10.5, 16, 36, 50 at z 8.2).
    // Nothing is placed on the road (z -1..7) or in the shot 1-6 camera lanes.
    // Deep band kept short (4-6.5 m) and far north so no canopy pokes above the rooflines into the
    // top-label band; the x 6 shade tree moved to x 10.5 because it sat dead-centre in shots 5-6;
    // the x 18 shade tree moved to x 16 because it sat on the shot-9 view axis and occluded
    // the announcement board and the office sign (Batch 2 fix pass 2); the x -16 shade tree
    // moved to x -20 because it stood directly in front of the 4K television and its
    // canopy intruded into shot 13 (Batch 3 fix).
    const tr = rng(SEED);
    const kinds: VegKind[] = ["round", "fat", "tall", "round", "tall", "cone"];
    for (let i = 0; i < 40; i++) {
      const zone = i % 2;
      const x = -70 + tr() * 150, z = zone === 0 ? 24 + tr() * 24 : -45 + tr() * 37;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 4 + tr() * 2.5;
      const t = mkTree(kind, h, SEED + 100 + i);
      t.position.set(x, 0, z); t.rotation.y = tr() * 6.28;
      R.add(t);
    }
    for (const [sx, sh] of [[-26, 5.0], [-20, 4.6], [10.5, 4.6], [16, 4.6], [36, 5.0], [50, 4.8]] as const) {
      const t = mkTree("round", sh, SEED + 900 + Math.round(sx));
      t.position.set(sx, 0, 8.2);
      // (Fix 12: keep the x16 tree so update() can hide it in shot 27 only; its canopy
      // blocks the announcement board and the office sign from the shot-27 camera.)
      if (sx === 16) this.tree16 = t;
      R.add(t);
    }
    // bushes on the verges
    const br = rng(SEED + 31);
    for (let i = 0; i < 24; i++) {
      const x = -65 + br() * 145, z = br() < 0.5 ? -42 + br() * 34 : 20 + br() * 22;
      const bush = mkTree("bush", 0.9 + br() * 0.8, SEED + 500 + i);
      bush.position.set(x, 0, z);
      R.add(bush);
    }
    // foreground bushes for the batch-1 street shots (south verge, z -4..-2, off the road)
    // (Batch 3 fix: the x 2 bush moved to x 5; the shot-18 tracking camera passes within
    // 2.4 m of it and its canopy filled the bottom-left 35% of the frame by f1560.)
    for (const [bx, bz, bs] of [[-14, -3, 1.1], [-9, -2.5, 0.9], [5, -3, 1.2], [8, -2.5, 1.0], [14, -3, 1.1]] as const) {
      const bush = mkTree("bush", bs, SEED + 840 + Math.round(bx * 10 + bz));
      bush.position.set(bx, 0, bz);
      R.add(bush);
    }

    // ---- houses (simple houses with tiled roofs, fronts face -z, like the Konda settlement) ----
    const plankWall = lam("plankWall", () => ({ map: planksHD(), color: "#d8c8a8" }));
    const zincRoof = lam("zincRoof", () => ({ map: roofHD("#8f97a8", true), side: THREE.DoubleSide }));
    const darkWin = lam("darkWin", () => ({ color: "#241f1c", side: THREE.DoubleSide }));
    const winFrameM = lam("winFrame", () => ({ color: "#7A5A38" }));
    const winGlassM = new THREE.MeshBasicMaterial({ color: "#FFC46B", side: THREE.DoubleSide });
    const winShineM = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const postM = lam("postWood", () => ({ color: "#6e4b33" }));
    const house = (x: number, z: number, w: number, d: number, floorY = 1.2) => {
      const hw = w / 2, hd = d / 2, wallH = 2.4, ridge = floorY + wallH + 1.5, eave = floorY + wallH;
      for (const [px, pz] of [[-hw + 0.2, -hd + 0.2], [hw - 0.2, -hd + 0.2], [-hw + 0.2, hd - 0.2], [hw - 0.2, hd - 0.2], [0, -hd + 0.2], [0, hd - 0.2]] as const)
        b.add(boxGeo(V(x + px - 0.09, 0, z + pz - 0.09), V(x + px + 0.09, floorY, z + pz + 0.09)), postM);
      b.add(boxGeo(V(x - hw, floorY, z - hd), V(x + hw, floorY + 0.15, z + hd)), plankWall);
      b.add(boxGeo(V(x - hw, floorY + 0.15, z - hd), V(x + hw, floorY + wallH, z - hd + 0.12)), plankWall);
      b.add(boxGeo(V(x - hw, floorY + 0.15, z + hd - 0.12), V(x + hw, floorY + wallH, z + hd)), plankWall);
      b.add(boxGeo(V(x - hw, floorY + 0.15, z - hd), V(x - hw + 0.12, floorY + wallH, z + hd)), plankWall);
      b.add(boxGeo(V(x + hw - 0.12, floorY + 0.15, z - hd), V(x + hw, floorY + wallH, z + hd)), plankWall);
      const o = 0.4;
      b.add(quad(V(x - hw - o, eave, z - hd - o), V(x + hw + o, eave, z - hd - o), V(x + hw + o, ridge, z), V(x - hw - o, ridge, z), 2, 1), zincRoof);
      b.add(quad(V(x + hw + o, eave, z + hd + o), V(x - hw - o, eave, z + hd + o), V(x - hw - o, ridge, z), V(x + hw + o, ridge, z), 2, 1), zincRoof);
      const wz = z - hd - 0.02;
      for (const wx of [x - w * 0.28, x + w * 0.28]) {
        b.add(quad(V(wx - 0.45, floorY + 0.8, wz), V(wx + 0.45, floorY + 0.8, wz), V(wx + 0.45, floorY + 1.7, wz), V(wx - 0.45, floorY + 1.7, wz)), darkWin);
        for (const [x0, x1, y0, y1] of [[wx - 0.53, wx - 0.44, floorY + 0.72, floorY + 1.78], [wx + 0.44, wx + 0.53, floorY + 0.72, floorY + 1.78], [wx - 0.53, wx + 0.53, floorY + 1.7, floorY + 1.78], [wx - 0.53, wx + 0.53, floorY + 0.72, floorY + 0.8]] as const)
          b.add(boxGeo(V(x0, y0, wz - 0.05), V(x1, y1, wz)), winFrameM);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), winGlassM);
        glass.position.set(wx, floorY + 1.25, wz - 0.01); R.add(glass);
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.85), winShineM);
        shine.position.set(wx - 0.12, floorY + 1.25, wz - 0.02); shine.rotation.z = 0.45; R.add(shine);
      }
      b.add(quad(V(x - 0.45, floorY + 0.15, wz), V(x + 0.45, floorY + 0.15, wz), V(x + 0.45, floorY + 1.9, wz), V(x - 0.45, floorY + 1.9, wz)), darkWin);
      b.add(boxGeo(V(x - 0.6, 0, z - hd - 0.7), V(x + 0.6, 0.35, z - hd)), plankWall);
      b.add(boxGeo(V(x - 0.6, 0.35, z - hd - 0.35), V(x + 0.6, 0.7, z - hd)), plankWall);
    };
    house(-50, 14, 7, 5); // west residential house (shot 22 yard is at x -48, z 12)
    house(66, 14, 7, 5); // east residential house
    house(-62, 24, 6, 4.5); // far west house, background
    house(11, 12, 6, 5); // infill house between the shophouse row (ends x 6) and the office (starts x 16)

    // ---- shophouses (north side, x -38..6, z 9..16): plaster walls, flat roofs, shop fronts ----
    const shopCols = ["#D8B48A", "#C8A878", "#E8D8B8"];
    const shopM = (i: number) => lam("shop" + i, () => ({ color: shopCols[i % 3] }));
    const shopRoofM = lam("shopRoof", () => ({ color: "#7A6A5A" }));
    const doorM = lam("shopDoor", () => ({ color: "#5A3A26", side: THREE.DoubleSide }));
    // Shophouse windows: framed, with varied glass (lit shopfront, curtains, reflection shine).
    // Frames are thin boxes proud of the wall (z 8.93..8.99); glass planes sit at z 8.95-8.96.
    const curtainM = new THREE.MeshBasicMaterial({ color: "#E8DCC8", side: THREE.DoubleSide });
    const shopWin = (x0: number, x1: number, y0: number, y1: number, style: "lit" | "curtain" | "reflect") => {
      b.add(quad(V(x0, y0, 8.98), V(x1, y0, 8.98), V(x1, y1, 8.98), V(x0, y1, 8.98)), darkWin);
      for (const [fx0, fx1, fy0, fy1] of [
        [x0 - 0.09, x0, y0 - 0.09, y1 + 0.09],
        [x1, x1 + 0.09, y0 - 0.09, y1 + 0.09],
        [x0 - 0.09, x1 + 0.09, y1, y1 + 0.09],
        [x0 - 0.09, x1 + 0.09, y0 - 0.09, y0],
      ] as const) b.add(boxGeo(V(fx0, fy0, 8.93), V(fx1, fy1, 8.99)), winFrameM);
      b.add(boxGeo(V(x0 - 0.14, y0 - 0.16, 8.92), V(x1 + 0.14, y0 - 0.08, 9.0)), winFrameM); // sill
      const wcx = (x0 + x1) / 2, wcy = (y0 + y1) / 2, ww = x1 - x0, wh = y1 - y0;
      if (style === "lit") {
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww - 0.06, wh - 0.06), winGlassM);
        glass.position.set(wcx, wcy, 8.96); R.add(glass);
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, wh + 0.05), winShineM);
        shine.position.set(wcx - 0.18, wcy, 8.95); shine.rotation.z = 0.45; R.add(shine);
      } else if (style === "curtain") {
        const c1 = new THREE.Mesh(new THREE.PlaneGeometry((ww - 0.1) / 2, wh - 0.06), curtainM);
        c1.position.set(wcx - (ww - 0.1) / 4 - 0.02, wcy, 8.96); R.add(c1);
        const c2 = new THREE.Mesh(new THREE.PlaneGeometry((ww - 0.1) / 2, wh - 0.06), curtainM);
        c2.position.set(wcx + (ww - 0.1) / 4 + 0.02, wcy, 8.96); R.add(c2);
        const rod = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.05, 0.03), winFrameM);
        rod.position.set(wcx, y1 - 0.12, 8.95); R.add(rod);
      } else {
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, wh + 0.05), winShineM);
        shine.position.set(wcx - 0.18, wcy, 8.95); shine.rotation.z = 0.45; R.add(shine);
      }
    };
    for (let i = 0; i < 4; i++) {
      const cx = -32 + i * 11, w = 10, hw = w / 2;
      b.add(boxGeo(V(cx - hw, 0, 9), V(cx + hw, 5.2, 16), 0), shopM(i)); // block
      b.add(boxGeo(V(cx - hw - 0.2, 5.2, 9), V(cx + hw + 0.2, 5.6, 16), 0), shopRoofM); // parapet roof
      // shopfront: open doorway + window on the front wall (z 9), dark quads facing -z
      b.add(quad(V(cx - 1.6, 0.1, 8.98), V(cx - 0.2, 0.1, 8.98), V(cx - 0.2, 2.6, 8.98), V(cx - 1.6, 2.6, 8.98)), doorM);
      shopWin(cx + 0.8, cx + 3.2, 1.2, 2.8, "lit"); // ground-floor shopfront, lit interior
      // small upper windows, alternating glass so the four shophouses do not look identical
      shopWin(cx - 2.5, cx - 0.5, 3.4, 4.4, i % 2 === 0 ? "lit" : "curtain");
      shopWin(cx + 1.5, cx + 3.5, 3.4, 4.4, i % 2 === 0 ? "reflect" : "lit");
    }
    // Wall-mounted television on the middle shophouse wall (x -14, z 8.9), facing south (-z).
    // (User decision 2026-12-02: the "KUALITAS 4K" billboard becomes a TV showing only "4K".)
    // Bezel: dark box 6.4 x 3.4 x 0.18; screen: bright "4K" canvas plane proud of the bezel;
    // standby LED dot at the bezel's bottom-right corner. MeshBasicMaterial so the screen
    // stays bright and readable at dusk (shot 35) too.
    const tvScreenTex = ctex("tvScreen4K", 1024, 512, (g) => {
      const grad = g.createLinearGradient(0, 0, 1024, 512);
      grad.addColorStop(0, "#0E2A52"); grad.addColorStop(0.5, "#0A1A38"); grad.addColorStop(1, "#123058");
      g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
      g.fillStyle = "rgba(255,255,255,0.07)"; // soft screen sheen, top-left diagonal
      g.beginPath(); g.moveTo(0, 0); g.lineTo(420, 0); g.lineTo(180, 512); g.lineTo(0, 512); g.closePath(); g.fill();
      g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
      g.shadowColor = "#7FD8FF"; g.shadowBlur = 36;
      g.font = "900 300px Arial, sans-serif";
      g.fillText("4K", 512, 268);
    });
    const tvBezelM = lam("tvBezel", () => ({ color: "#14171C" }));
    b.add(boxGeo(V(-17.2, 2.5, 8.82), V(-10.8, 5.9, 9.0)), tvBezelM); // bezel box, front face z 8.82
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.9), new THREE.MeshBasicMaterial({ map: tvScreenTex }));
    tvScreen.position.set(-14, 4.2, 8.8); tvScreen.rotation.y = Math.PI;
    R.add(tvScreen);
    const tvLed = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.09), new THREE.MeshBasicMaterial({ color: "#FF3A2A" }));
    tvLed.position.set(-10.95, 2.68, 8.8); tvLed.rotation.y = Math.PI; // standby LED, bezel bottom-right
    R.add(tvLed);
    // JANJI poster on the west shophouse wall (x -30, z 8.9), facing south
    const janjiTex = signTex("janjiPoster", 512, 384, "#E8E0D0", "#8A2A2A", [{ t: "JANJI", px: 120 }, { t: "TERPENUHI", px: 64 }]);
    const janji = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), new THREE.MeshBasicMaterial({ map: janjiTex }));
    janji.position.set(-30, 2.6, 8.9); janji.rotation.y = Math.PI;
    R.add(janji);

    // ---- service office (north side, x 16..36, z 9..20): columns, counter, queue rail, board ----
    // (Batch 2 fix: the main block was a solid box z 12..20, so the counter, the clerk and the
    // announcement board were all INSIDE it and invisible, and the queue stood at y 0 with
    // their legs buried in the terrace slab. The front wall is recessed to z 14.5 and the
    // terrace extended to z 14.5, so the counter, the clerk and the board sit in a real
    // open-fronted service hall; the queue stands on the terrace at y 0.4.)
    const officeM = lam("office", () => ({ color: "#D8D2C4" }));
    const officeRoofM = lam("officeRoof", () => ({ color: "#5A6A7A" }));
    const colM = lam("officeCol", () => ({ color: "#F4F1EA" }));
    b.add(boxGeo(V(16, 0, 14.5), V(36, 6.5, 20), 0), officeM); // main block (recessed front wall)
    b.add(boxGeo(V(15.5, 6.5, 11.5), V(36.5, 7, 20.5), 0), officeRoofM); // roof slab
    b.add(boxGeo(V(16, 0, 9), V(36, 0.4, 14.5), 0), officeM); // front terrace (extended)
    // (Fix 15, wowo's choice "Geser kolom/papan biar utuh": the x 20.5 column is
    // REMOVED, not moved. The proj_fix15 checker (sample-based, columns as true
    // cylinders r 0.30) proves every move of it fragments something: x 24 breaks the
    // sabar sign (52%), x 28.5 hides queue citizen q12 entirely in shots 19 and 26,
    // x 31.5 crowds the x 30 column into a 1.5 m pair, x 15.5 stands off the office
    // wall as a stray. With the column gone the colonnade is [18, 26, 30, 34]: the
    // 18->26 bay is 8 m, a double-width entrance bay holding the office sign, and the
    // office sign + sabar sign + board all read 100% in shots 9, 10, 19, 26, 27
    // (sabar 98% only at shot 27's end frame, 3 samples leaving the frame edge,
    // pre-existing). No citizen is hidden by any remaining column.)
    for (const cx of [18, 26, 30, 34]) { // columns on the terrace edge (z 9.5)
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.1, 10), colM);
      col.position.set(cx, 3.45, 9.5); col.castShadow = true;
      R.add(col);
    }
    // office sign board on the recessed front wall (lowered to y 4.6 so its top stays clear of
    // the top label in the close-ups, shots 11/12; was y 5.6, top in the label zone)
    // (Fix 10b: same canvas-overflow defect as the sabar sign: "KANTOR PELAYANAN" at 110px
    // measures 1163px in Liberation Sans Bold, 139px wider than the 1024px canvas, so the
    // text was clipped at both ends on top of the column occlusion. Now 92px (973px).)
    const offTex = signTex("officeSign", 1024, 256, "#2E4A7A", "#FFFFFF", [{ t: "KANTOR PELAYANAN", px: 92 }]);
    const offSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: offTex }));
    // (Fix 12: moved west 1 m, centre x 26 -> 25, so its west end clears the x18 column
    // from the shot-27 camera and the sign reads whole there; it now shares the banner's
    // centre x 25. Still 7 m wide, same y. The regression checker confirms it stays at
    // least partly visible in every other office shot (9, 10, 19, 23, 24, 26, 28).)
    // (Fix 13, wowo's choice "Perkecil papan biar utuh": narrowed 7 -> 4.6 m wide
    // (4.6 x 1.15 keeps the 4:1 canvas aspect, same 1024x256 canvas and 92px font, so the
    // text still measures 973px with a 51px margin in Liberation Sans Bold) and centred
    // x 23.75. The fix-13 checker (proj_fix13.cjs, sample-based text visibility, not just
    // corners) picks this as the best narrowing: mean text visibility across the seven
    // office shots 36% -> 48%, worst shot 19% -> 33%. HONEST LIMIT, do not claim more:
    // narrowing alone cannot make the sign read whole in all seven shots. The binding
    // (Fix 14, wowo: the banner moved to the town square, so it no longer covers the
    // sign. The proj_fix14 checker (banner removed from the occluders) says the sign's
    // text is now S9 62%, S10 71%, S19 67-71%, S26 51%, S27 48-57% visible: better than
    // fix 13's worst 33%, but STILL not whole anywhere. The remaining blocker is the
    // x20.5 column (18-24 samples in every shot) plus the x18 column in shot 27 (24-27
    // samples) and the lamp/tree16 in shot 26. Fix 13's claim that the banner was the
    // binding occluder was only half right: it was the binding occluder for the eastern
    // cameras, but the columns fragment the sign from every office camera too. Making it
    // whole needs moving a column or the sign, which needs wowo's call. Do not claim whole.)
    // (Fix 15: sign centre x 23.75 -> 26, same 4.6 m width, y 4.6. With the x 20.5
    // column removed the sign sits in the wide 18->26 entrance bay; cx 26 is the only
    // centre that reads 100% in all five office shots per the proj_fix15 checker
    // (cx 25 drops shot 27 to 76-81%, its west end leaving the frame).)
    offSign.position.set(26, 4.6, 14.4); offSign.rotation.y = Math.PI;
    R.add(offSign);
    // counter (x 21..28.5, z 13) sits on the terrace (y 0.4..1.5) + queue rail (z 11, x 19..33,
    // raised to waist height now the queue stands on the terrace)
    // (Fix 9: counter extended east 27 -> 28.5 so the MOHON BERSABAR sign at x 25.4..27.4
    // sits fully on it instead of overhanging its east end; rail extended 29 -> 33 for the
    // busier 7-person queue, which now runs to x 30.5.)
    const counterM = lam("counter", () => ({ color: "#8A6A4A" }));
    b.add(boxGeo(V(21, 0.4, 12.7), V(28.5, 1.5, 13.3), 0), counterM);
    const railM = lam("rail", () => ({ color: "#C8C8C8" }));
    b.add(boxGeo(V(19, 1.35, 10.9), V(33, 1.45, 11.1), 0), railM);
    for (const rx of [19, 24, 29, 33]) b.add(boxGeo(V(rx - 0.05, 0.4, 10.95), V(rx + 0.05, 1.4, 11.05), 0), railM);
    // MOHON BERSABAR / DALAM PROSES EVALUASI sign on the counter, facing south
    // (Fix 9: moved from x 24 to x 26.4 and narrowed 2.4 -> 2.0 m wide (2.0 x 1.0 keeps the
    // 2:1 canvas aspect), so the whole text sits in the projected gap between columns 20.5
    // and 26 as seen from all six office shots; the old spot put "MOHON" behind the x 22
    // column in shots 9/19 and the east end behind the x 26 column in shots 23/24.)
    // (Fix 10: narrowed again 2.0 -> 1.8 m wide (1.8 x 0.9 keeps the 2:1 aspect), because
    // the sign's west edge at x 25.4 covered the final "N" of the board's "JAM LAYANAN" in
    // shot 23 by 0.05 m; at 1.8 m the sign reads whole and the board's line 2 clears it.
    // The fix-9 checker missed this because it did not model the queue citizens standing
    // in front of the sign and board, which is why the first fix-9 stills still showed
    // "MOHON BERSABA" and "08." hidden; the fix-10 checker models citizens + banner.)
    // (Fix 10b: the text itself was clipped by its own canvas, not by any occluder. The
    // earlier Arial em-table measurement said "MOHON BERSABAR" at 110px spans 993px and
    // fits the 1024px canvas, but the render font is Liberation Sans Bold (Arial metrics),
    // which measures 1076px at 110px, so the text overflowed by 51px and the "M" and the
    // final "R" were cut by the canvas edges in every shot. Line 1 is now 96px (939px) and
    // line 2 is 64px (852px), both with margin; the smaller text only makes the fix-10
    // checker (which assumed the wider 0.015-0.985 text span) more conservative.)
    const sabarTex = signTex("sabarSign", 1024, 512, "#F4F1EA", "#1A1A1A", [{ t: "MOHON BERSABAR", px: 96 }, { t: "DALAM PROSES EVALUASI", px: 64 }]);
    const sabar = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshBasicMaterial({ map: sabarTex }));
    sabar.position.set(26.4, 1.95, 12.6); sabar.rotation.y = Math.PI;
    R.add(sabar);
    // announcement board on the recessed front wall (x 25.5, above the counter, facing south;
    // was x 20, z 19.9, inside the solid block and out of frame in shot 9)
    // (Fix 9: moved from x 22.5 to x 25.5 and narrowed 3.0 -> 2.4 m wide (2.4 x 1.6 keeps the
    // 3:2 canvas aspect), so all three lines read whole in shots 19/23/24; the old spot put
    // its east end out of frame ("PENGUMU...", "AM LAYA...", "08.00 - 1...").)
    // (Fix 10: lowered from y 2.8 to y 2.5, because the PROGRAM BERHASIL banner (then at
    // y 2.85..4.35, z 9.2, in front of the board) covered the board's line 1 "PENGUMUMAN"
    // in shots 23/24; at y 2.5 all three lines sit below the banner's bottom edge in
    // screen space. Fix 14: the banner has since moved to the town square, so it no
    // longer hangs in front of the board at all; the lowered board stays as is.)
    const boardTex = signTex("boardPengumuman", 768, 512, "#E8DCC8", "#1A1A1A", [{ t: "PENGUMUMAN", px: 90 }, { t: "JAM LAYANAN", px: 70 }, { t: "08.00 - 15.00", px: 64 }]);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: boardTex }));
    board.position.set(25.5, 2.5, 14.4); board.rotation.y = Math.PI;
    // (Fix 12: keep the board so update() can hide it in shot 27 only. The 2.4 m board
    // cannot sit whole in the 1.53 m clear gap between the col18 and col20.5 shadows as
    // seen from the shot-27 camera, and moving it would break the five approved office
    // shots where it reads whole, so it is out of shot 27 instead of cut at the edge.)
    this.board = board;
    R.add(board);
    // ---- the town square / alun-alun (Fix 14, wowo: the office front and the PROGRAM
    // BERHASIL celebration are TWO different places) ----
    // A separate open plaza on the south side of the street, opposite the office across
    // the road: x 19..31, z -13..-4. Warm sandstone paving (top flush with the road at
    // y 0.02, so the cast ground shadows still sit on it), a terracotta backdrop wall the
    // banner hangs on, and low planters with shrubs at the wall's ends. The checker
    // verified the rect is clear of the randomly-placed south-band trees and bushes
    // (nearest south tree x 34.63, z -11.17, east of the plaza). No pennant poles: the
    // first two pole spots put a pole in the shot-24 foreground or crowding citizen3.
    const plazaM = lam("plazaPaving", () => ({ color: "#C7A184" }));
    const plazaSlab = new THREE.Mesh(new THREE.BoxGeometry(12, 0.07, 9), plazaM);
    plazaSlab.position.set(25, -0.015, -8.5); plazaSlab.receiveShadow = true;
    R.add(plazaSlab);
    const plazaWallM = lam("plazaWall", () => ({ color: "#B4552D" }));
    const plazaWall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.5, 0.9), plazaWallM);
    plazaWall.position.set(25, 2.75, -13.05); plazaWall.castShadow = true;
    R.add(plazaWall);
    const planterM = lam("planter", () => ({ color: "#8A6A4A" }));
    const shrubM = lam("plazaShrub", () => ({ color: "#3E7A3A" }));
    for (const px of [20.2, 29.8]) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.7), planterM);
      pl.position.set(px, 0.25, -12.1); R.add(pl);
      const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), shrubM);
      shrub.position.set(px, 0.75, -12.1); shrub.scale.y = 0.7; R.add(shrub);
    }
    // PROGRAM BERHASIL banner on the square's terracotta wall (flutters in update)
    // (Fix 14: moved here from the office front, where it hung at z 9.2 across the office
    // sign and was the binding occluder for the eastern cameras. It now faces north
    // (rotation.y 0) toward the plaza cameras, same 6 m width, same y 3.6, centre x 25.)
    const banTex = signTex("bannerBerhasil", 1024, 192, "#C82A2A", "#FFFFFF", [{ t: "PROGRAM BERHASIL", px: 96 }]);
    this.banner = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: banTex, side: THREE.DoubleSide }));
    this.banner.position.set(25, 3.6, -12.5); this.banner.rotation.y = 0;
    R.add(this.banner);
    // ---- celebration dressing for the PROGRAM BERHASIL moment (shots 23-24 only) ----
    // The government shows off a bare-minimum achievement like a grand success, so the
    // dressing is deliberately over the top: bunting, balloons, falling confetti and a warm
    // glow behind the banner. All of it is hidden in every other shot (gated in update()).
    const glowTex = ctex("bannerGlow", 256, 256, (g) => {
      const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
      grad.addColorStop(0, "rgba(255, 220, 120, 0.85)");
      grad.addColorStop(0.6, "rgba(255, 200, 90, 0.35)");
      grad.addColorStop(1, "rgba(255, 200, 90, 0)");
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    });
    this.bannerGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.6),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }));
    this.bannerGlow.position.set(25, 3.6, -12.35); this.bannerGlow.rotation.y = 0;
    this.bannerGlow.visible = false;
    R.add(this.bannerGlow);
    // bunting: string + 10 triangle flags across the square, just above the banner
    const stringM = lam("buntString", () => ({ color: "#3A3A3A" }));
    const buntString = new THREE.Mesh(new THREE.BoxGeometry(10, 0.03, 0.03), stringM);
    buntString.position.set(25, 4.72, -12.3); buntString.visible = false;
    R.add(buntString); this.bunting.push(buntString);
    const buntCols = ["#C82A2A", "#F2C230", "#2E6B5A", "#3f6fb5"];
    const triShape = new THREE.Shape();
    triShape.moveTo(-0.22, 0); triShape.lineTo(0.22, 0); triShape.lineTo(0, -0.5); triShape.closePath();
    const triGeo = new THREE.ShapeGeometry(triShape);
    for (let i = 0; i < 10; i++) {
      const flag = new THREE.Mesh(triGeo, new THREE.MeshBasicMaterial({ color: buntCols[i % 4], side: THREE.DoubleSide }));
      flag.position.set(20.5 + i, 4.7, -12.3); flag.rotation.y = 0;
      flag.visible = false;
      R.add(flag); this.bunting.push(flag);
    }
    // balloons: 3 spheres + strings, bobbing in front of the square's wall
    const balCols = ["#C82A2A", "#F2C230", "#3f6fb5"];
    for (let i = 0; i < 3; i++) {
      const bal = new THREE.Group();
      const sph = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshBasicMaterial({ color: balCols[i] }));
      bal.add(sph);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4), stringM);
      str.position.y = -0.8; bal.add(str);
      const bx = [22.5, 24.5, 28][i], by = [4.9, 5.2, 4.8][i];
      bal.position.set(bx, by, -11.5);
      bal.userData = { baseY: by, ph: i * 2.1 };
      bal.visible = false;
      R.add(bal); this.balloons.push(bal);
    }
    // confetti: 36 small bright planes falling in front of the square's wall, deterministic from f
    const confCols = ["#C82A2A", "#F2C230", "#2E6B5A", "#3f6fb5", "#E87AB0"];
    const confRng = rng(SEED + 77);
    for (let i = 0; i < 36; i++) {
      const piece = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.18),
        new THREE.MeshBasicMaterial({ color: confCols[i % 5], side: THREE.DoubleSide }));
      piece.userData = { bx: 20 + confRng() * 10, bz: -11.5 + confRng() * 1.5, off: confRng() * 5.5, spin: 1.5 + confRng() * 2.5, ph: confRng() * 6.28 };
      piece.visible = false;
      R.add(piece); this.confetti.push(piece);
    }
    // flag pole + flag at the office corner
    const poleM = lam("pole", () => ({ color: "#8A8A8A" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), poleM);
    pole.position.set(37, 3.5, 9.5); R.add(pole);
    this.flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ color: "#C82A2A", side: THREE.DoubleSide }));
    this.flag.position.set(37.75, 6.4, 9.5);
    R.add(this.flag);

    // ---- market stalls (north side, x 40..58, z 12..16): striped awnings, crates, price boards ----
    const crateM = lam("crate", () => ({ color: "#A8763E" }));
    const stallCols = ["#C82A2A", "#2E6B5A", "#D97A2E"];
    const priceLines = [
      [{ t: "BERAS", px: 90 }, { t: "15.000", px: 110 }],
      [{ t: "MINYAK", px: 90 }, { t: "38.000", px: 110 }],
      [{ t: "GULA", px: 90 }, { t: "17.500", px: 110 }],
    ];
    for (let i = 0; i < 3; i++) {
      const cx = 44 + i * 6;
      // stall counter + posts
      b.add(boxGeo(V(cx - 2.2, 0, 13.5), V(cx + 2.2, 1.0, 15.5), 0), crateM);
      for (const [px, pz] of [[cx - 2.2, 13.2], [cx + 2.2, 13.2], [cx - 2.2, 15.8], [cx + 2.2, 15.8]] as const)
        b.add(boxGeo(V(px - 0.07, 0, pz - 0.07), V(px + 0.07, 2.6, pz + 0.07), 0), postM);
      // striped awning, sloped toward the street (south), flutters in update
      const awn = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.2), new THREE.MeshBasicMaterial({ map: awningTex(stallCols[i]), side: THREE.DoubleSide }));
      awn.position.set(cx, 2.7, 12.6); awn.rotation.x = -0.5;
      R.add(awn); this.awnings.push(awn);
      // crates of goods on the counter
      for (const [ox, oy] of [[-1.4, 0], [-0.4, 0.3], [0.7, 0]] as const)
        b.add(boxGeo(V(cx + ox - 0.4, 1.0, 14.2 + oy), V(cx + ox + 0.4, 1.5, 14.9 + oy), 0), crateM);
      // price tag board facing south, in front of the stall
      const pTex = signTex("price" + i, 512, 384, "#F4F1EA", "#1A1A1A", priceLines[i]);
      const price = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: pTex }));
      price.position.set(cx, 1.6, 11.6); price.rotation.y = Math.PI;
      R.add(price);
    }

    // ---- SEDANG DIPERBAIKI standing sign by the cracked road (x 5.2, z 1.0), A-frame ----
    // (Batch 2 fix: moved 0.8 m west and 0.5 m north, closer to the narrator at (3, 0, 2), so
    // the sign and the narrator fit in one frame in shot 8; was x 6, z 0.5.)
    // (Batch 2 fix pass 2: the sign faced south-east (rotation.y = PI - 0.4), so the shot-8
    // camera, south-west of it, saw it edge-on as a thin yellow line and the text was never
    // readable; it now faces west (rotation.y = -PI/2), the bisector of the narrator
    // (north-west of the sign) and the camera (south-west), so both read it face-on.)
    const perbaikiTex = signTex("perbaikiSign", 768, 512, "#F2C230", "#1A1A1A", [{ t: "SEDANG", px: 120 }, { t: "DIPERBAIKI", px: 110 }]);
    const perbaiki = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: perbaikiTex, side: THREE.DoubleSide }));
    perbaiki.position.set(5.2, 0.9, 1.0); perbaiki.rotation.y = -Math.PI / 2;
    R.add(perbaiki);
    const perbaikiLeg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), postM);
    perbaikiLeg.position.set(5.2, 0.3, 1.0); perbaikiLeg.rotation.y = -Math.PI / 2;
    R.add(perbaikiLeg);

    // ---- laundry lines (far west south verge, x -58..-48, z -2.5; west near the houses, x -46..-40, z 8.5) ----
    // (Batch 3 fix: the x -20..-10 line sat 0.3 m from the shot-13 camera start, and its
    // east cloth filled the right 60% of the frame at f1030; moved far west where no camera
    // lane passes. It was already invisible in the approved batch 1-2 stills, so nothing is lost.)
    // (Fix 11: a third line at x -2..4, z 8.5, in front of the shophouse wall behind the
    // shot-30 group, so the "laundry sways" beat reads there. It also enters the background
    // of shots 3, 4, 14 and 16 (same street, same wall); those stills are re-checked.)
    const clothCols = ["#E8E0D0", "#C85A7A", "#5A7A8A", "#E8B93A"];
    const laundryLine = (x0: number, x1: number, z: number) => {
      for (const px of [x0, x1]) b.add(boxGeo(V(px - 0.06, 0, z - 0.06), V(px + 0.06, 2.1, z + 0.06), 0), postM);
      const n = 3;
      for (let i = 0; i < n; i++) {
        const cx = x0 + ((x1 - x0) * (i + 0.5)) / n;
        // (Fix 11: the index (i + round(x0)) % 4 goes NEGATIVE for negative x0 (JS % keeps
        // the sign), so every line with a negative x0 had two cloths with colour undefined
        // (white, which reads as flat grey in shadow, indistinguishable from a dark
        // window) and one cream cloth. The double modulo keeps the index in 0..3, so the
        // cloths cycle cream / pink / blue-grey / yellow as intended.)
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshLambertMaterial({ color: clothCols[(((i + Math.round(x0)) % 4) + 4) % 4], side: THREE.DoubleSide }));
        cloth.position.set(cx, 1.55, z);
        R.add(cloth); this.laundry.push(cloth); this.laundryBase.push(0);
      }
    };
    laundryLine(-58, -48, -2.5);
    laundryLine(-46, -40, 8.5);
    laundryLine(-2, 4, 8.5);

    // ---- street lamps (north sidewalk edge). Short (3.6 m) so the lamp head stays clear of the
    // top label in the batch-1 street shots (was 4.2 m, head crowded the label in shots 3-4). ----
    const lampM = lam("lamp", () => ({ color: "#3A3A3A" }));
    const lampGlowM = new THREE.MeshBasicMaterial({ color: "#FFE8B0" });
    // (Batch 4 fix: the lamp stood at x 22, directly in front of the PROGRAM BERHASIL
    // banner's west end (when the banner still hung at the office front), so its pole cut
    // the banner's final "L" in shots 23 and 24; it moved to x 20, clear of the banner
    // (banner spans x 22..28) and of the queue, and its head no longer touches the top
    // label in shot 9 or 10. Fix 14: the banner has since moved to the town square.)
    // (Fix 9: the pole at x 20 still crossed the MOHON BERSABAR sign's west text from the
    // B cameras (shots 9/19/26 second half) and the board's line-1 east text from the A
    // cameras, per the proj_fix9 checker with the true pole z 6.8; moved to x 18, clear
    // of the sign, the board and the banner from all six office shots.)
    // (Fix 10: at x 18 the pole stood directly in front of the queue citizen at x 21 from
    // the A cameras, hiding his head; moved to x 17, clear of the sign, the board, the
    // banner and every citizen, per the proj_fix10 checker. Fix 14: the banner has since
    // moved to the town square, so the lamp no longer relates to it.)
    // (Fix 15: the pole at x 17 was the last blocker of the office sign in shot 27
    // (9 samples, the pole in front of the sign's middle-right from the shot-27
    // camera); moved to x 14, whose pole shadow on the sign plane lands at
    // x 20.8-21.1, west of the sign span 23.82-28.18, so the sign reads 100% in
    // shot 27 too. x 15 also clears it but x 14 gives more clearance; x 16 does
    // not clear it (86%). Moving east to x 20 is wrong: it would stand directly in
    // front of ANTRE at x 20 in the queue shots.)
    for (const lx of [-2, 14]) {
      const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 8), lampM);
      poleL.position.set(lx, 1.8, 6.8); R.add(poleL);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), lampM);
      arm.position.set(lx, 3.55, 6.3); R.add(arm);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), lampGlowM);
      lamp.position.set(lx, 3.45, 5.8); R.add(lamp);
    }
    b.build(R);

    // ---- grass tufts (instanced, sway in update) ----
    const gr = rng(SEED + 13);
    const bladeGeo = new THREE.ConeGeometry(0.09, 0.6, 4);
    bladeGeo.translate(0, 0.3, 0);
    const bladeM = new THREE.MeshLambertMaterial({ color: "#5F9A44" });
    const dryM = new THREE.MeshLambertMaterial({ color: "#A8934A" });
    const N_G = 400, N_D = 90;
    this.grassGreen = new THREE.InstancedMesh(bladeGeo, bladeM, N_G);
    this.grassDry = new THREE.InstancedMesh(bladeGeo, dryM, N_D);
    for (let i = 0; i < N_G; i++) {
      // verges only: south of the south sidewalk (z -45..-4) or north of the buildings (z 21..45)
      let x = -65 + gr() * 150; const z = gr() < 0.5 ? -45 + gr() * 41 : 21 + gr() * 24;
      // (Fix 14: two tufts landed in the town-square cameras' foreground lane (x 20..25,
      // z -4.5..-3.5) on the verge at the slab's north edge; the big one (i 157, scale 1.57)
      // read as a stray green traffic cone in front of the narrator's legs in shots 23/24.
      // Shift any tuft in that lane 5 m west, out of the square cameras' view; it stays on
      // the verge and is behind the batch-1 street cameras, so no other shot changes.)
      if (z >= -4.5 && z <= -3.5 && x >= 20 && x <= 25) x -= 5;
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      // dry tufts along the road edges (z -0.8..-0.2 and 7.2..8), never on the road itself.
      // Kept short and dull so they read as dry grass, not traffic cones.
      // (Batch 2 fix: tufts in the low-camera lane x -2..10 on the south edge sat ~2 m in front
      // of the shot 7/8 lenses and read as giant gold spikes, so they are moved to the north
      // edge instead; the seeded rng sequence is unchanged.)
      let x = -60 + gr() * 130, z = gr() < 0.5 ? -0.8 + gr() * 0.6 : 7.2 + gr() * 0.8;
      if (z < 0 && x >= -2 && x <= 10) z = 7.2 + (z + 0.8) * 1.33;
      this.grassDryBase.push({ x, z, ph: gr() * 6.28, s: 0.5 + gr() * 0.5 });
    }
    for (const m of [this.grassGreen, this.grassDry]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    // small foreground tufts for the batch-1 street shots (south verge, between the cameras and the road)
    const tuftGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
    tuftGeo.translate(0, 0.14, 0);
    const tuftM = new THREE.MeshLambertMaterial({ color: "#6AA84E" });
    const N_T = 300;
    this.tufts = new THREE.InstancedMesh(tuftGeo, tuftM, N_T);
    const tr2 = rng(SEED + 55);
    for (let i = 0; i < N_T; i++) {
      const x = -20 + tr2() * 40, z = -4 + tr2() * 1.5; // south verge foreground, z -4..-2.5
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    this.tufts.castShadow = false; this.tufts.receiveShadow = true; this.tufts.frustumCulled = false; this.tufts.layers.set(NOINK); R.add(this.tufts);

    // ---- birds: dark chevrons, wings span z (perpendicular to flight), flap in update ----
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
    const showSun = phase === "dusk"; // low warm sun only in the closing lead-in; midday sun is high, out of frame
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
    // ---- foreground tufts sway (wind +x) ----
    for (let i = 0; i < this.tuftBase.length; i++) {
      const g = this.tuftBase[i];
      this.q.setFromAxisAngle(V(0, 0, 1), 0.1 * Math.sin(t * 1.9 + g.ph));
      this.m4.compose(this.v.set(g.x, 0, g.z), this.q, this.sc.set(g.s, g.s, g.s));
      this.tufts.setMatrixAt(i, this.m4);
    }
    this.tufts.instanceMatrix.needsUpdate = true;
    // ---- laundry sways, awnings flutter, banner flutters, flag sways (wind +x) ----
    for (let i = 0; i < this.laundry.length; i++) {
      this.laundry[i].rotation.x = 0.08 * Math.sin(t * 1.4 + i * 1.7);
      this.laundry[i].rotation.y = 0.05 * Math.sin(t * 1.1 + i);
    }
    for (let i = 0; i < this.awnings.length; i++) {
      this.awnings[i].rotation.z = 0.02 * Math.sin(t * 2.0 + i * 2.1);
    }
    if (this.banner) this.banner.rotation.z = 0.03 * Math.sin(t * 1.6);
    if (this.flag) this.flag.rotation.y = 0.15 * Math.sin(t * 2.4);
    // ---- shot-27 gating (fix 12): the x16 shade tree and the announcement board are
    // hidden in shot 27 only, so the office sign reads whole and no sign is cut at an
    // edge. The tree's canopy blocks the board and the sign from the shot-27 camera, and
    // the board cannot sit whole between the col18/col20.5 shadows from that camera.
    // Both stay visible in every other shot, including the adjacent office shots 26/28.
    if (this.tree16) this.tree16.visible = id !== 27;
    if (this.board) this.board.visible = id !== 27;
    // ---- batch-6 road fill (fix 16): only in shots 31-33 (the JANJI / walk / echo
    // beats). Hidden in every other shot, so the approved batches are unaffected.
    if (this.fill3133) this.fill3133.visible = id === 31 || id === 32 || id === 33;
    // ---- celebration dressing: only in shots 23-24 (the PROGRAM BERHASIL moment) ----
    // Hidden in every other shot, so the regression shots 9/10/19/26 are unaffected.
    // (Fix 14: the banner itself is gated too now that it lives at the town square; it
    // used to hang at the office front in every shot.)
    const celebrate = id === 23 || id === 24;
    if (this.banner) this.banner.visible = celebrate;
    if (this.bannerGlow) {
      this.bannerGlow.visible = celebrate;
      (this.bannerGlow.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.15 * Math.sin(t * 2.2);
    }
    this.bunting.forEach((m, i) => {
      m.visible = celebrate;
      if (i > 0) m.rotation.x = 0.12 * Math.sin(t * 2.0 + i * 1.3); // flags flutter, not the string
    });
    for (const b of this.balloons) {
      b.visible = celebrate;
      const d = b.userData as { baseY: number; ph: number };
      b.position.y = d.baseY + 0.12 * Math.sin(t * 1.1 + d.ph);
    }
    for (const p of this.confetti) {
      p.visible = celebrate;
      const d = p.userData as { bx: number; bz: number; off: number; spin: number; ph: number };
      const y = 5.5 - ((t * 0.7 + d.off) % 5.5); // falls 5.5 m over ~7.9 s, loops
      p.position.set(d.bx + 0.25 * Math.sin(t * 1.3 + d.ph), y, d.bz);
      p.rotation.set(t * d.spin + d.ph, t * d.spin * 0.7, 0);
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
    const tint = phase === "dusk" ? "#ffcf9e" : "#ffffff";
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
