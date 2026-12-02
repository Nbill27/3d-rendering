// The MBG school diorama as one three.js scene: school building with terrace + flag pole,
// SPPG kitchen with chimney + steam, clinic (puskesmas) with waiting bench, dilapidated
// classroom block, lunch table, two number boards, school gate, road, houses, hills, trees,
// bright morning sky turning to warm golden late light. NO GLB props anywhere: every element is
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

/** paved road: sun-bleached mid-grey base, speckles, thin cracks, bright markings.
 * (The base must be much lighter than dark asphalt: the two-tone shade path + Neutral
 * tone-map toe crush dark mid-tones, so a #4A4A4E base rendered at ~41 luminance and read as a void.) */
const asphaltTex = () => ctex("asphaltMBG", 1024, 1024, (g, r) => {
  g.fillStyle = "#8E8E94"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = ["#9A9AA0", "#7C7C84", "#A6A6AC", "#6A6A72"][Math.floor(r() * 4)];
    g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 4);
  }
  for (let i = 0; i < 6; i++) {
    g.fillStyle = "rgba(158,158,166,0.30)";
    g.fillRect(r() * 900, r() * 900, 120 + r() * 140, 60 + r() * 60);
  }
  for (let i = 0; i < 14; i++) {
    let x = r() * 1024, y = r() * 1024;
    g.strokeStyle = "rgba(70,70,78,0.75)"; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 220; y += (r() - 0.5) * 220; g.lineTo(x, y); }
    g.stroke();
  }
  g.fillStyle = "rgba(240,230,190,0.9)";
  for (let x = 0; x < 1024; x += 128) g.fillRect(x, 496, 80, 16);
  g.fillStyle = "rgba(235,230,210,0.75)";
  g.fillRect(0, 6, 1024, 10); g.fillRect(0, 1008, 1024, 10);
});

/** bold sign texture: background + centred lines of text.
 * `fam`/`wt` pick the canvas font; default Arial 900 keeps the older signs
 * (school, clinic, kitchen, posters) exactly as approved in batch 1.
 * Poppins ExtraBold boards auto-fit: the font is wider than Arial, so a line
 * that would overflow is shrunk until it fits inside the border. */
const signTex = (key: string, w: number, h: number, bg: string, fg: string, lines: { t: string; px: number }[], fam = "Arial", wt = 900) =>
  ctex(key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length;
    lines.forEach((ln, i) => {
      let px = ln.px;
      g.font = `${wt} ${px}px "${fam}", sans-serif`;
      const maxW = w - 48; // keep text inside the border with margin
      while (px > 20 && g.measureText(ln.t).width > maxW) {
        px -= 2;
        g.font = `${wt} ${px}px "${fam}", sans-serif`;
      }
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
  private laundry: THREE.Mesh[] = [];
  private laundryBase: number[] = [];
  private awnings: THREE.Mesh[] = [];
  private banner: THREE.Mesh | null = null;
  private flag: THREE.Mesh | null = null;
  private steam: THREE.Mesh[] = [];
  private steamBase: number[] = [];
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
    const discTex = () => ctex("sunDiscMBG", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloMBG", 256, 256, (g) => {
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
      midday: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.midday.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    for (let i = 0; i < 24; i++) {
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.morning[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: grass everywhere + paved school yard + road in front of the gate ----
    const b = new Batch();
    M.grass = lam("grassHD", () => ({ map: grassHD() }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // paved school yard: x -22..22, z 0..12 (light concrete, breaks up the lower frame)
    const yardM = lam("yardPave", () => ({ color: "#C8BFA8" }));
    b.add(quadUp(-22, 22, 0, 12, 1, 1, 0.03), yardM);
    // paved path from the road to the clinic door (x -31.5..-28.5, z -2..9.5):
    // breaks up the empty grass in front of the clinic (shot 2/19 foreground).
    b.add(quadUp(-31.5, -28.5, -2, 9.5, 1, 1, 0.03), yardM);
    // paved road in front of the gate: x -70..75, z -8..-2 (texture repeats 4x along the road)
    const roadTex = asphaltTex();
    roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(4, 1);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(145, 6), new THREE.MeshLambertMaterial({ map: roadTex }));
    road.rotation.x = -Math.PI / 2; road.position.set(2.5, 0.02, -5); road.receiveShadow = true;
    R.add(road);
    // zebra crossing at the gate (x -4..4): bright stripes break up the lower frame in the
    // shot-6 gate shots and give the children a crossing to walk.
    const crossM = new THREE.MeshLambertMaterial({ color: "#DDD8C8" });
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 5.4), crossM);
      stripe.position.set(-3.5 + i * 1.4, 0.035, -5.0); stripe.receiveShadow = true;
      R.add(stripe);
    }
    // light debris on the road (paper, leaves): small pale flecks for foreground life
    const debrisCols = ["#D8C890", "#C8D8A0", "#E8E0D0", "#D8B890"];
    const dr = rng(SEED + 777);
    for (let i = 0; i < 10; i++) {
      const dm = new THREE.MeshLambertMaterial({ color: debrisCols[i % 4] });
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.14 + dr() * 0.2, 0.02, 0.1 + dr() * 0.16), dm);
      d.position.set(-14 + dr() * 26, 0.03, -7.5 + dr() * 5); d.rotation.y = dr() * 3.14;
      R.add(d);
    }
    // ---- ground markings (2026-12-02 fix round 3): flat paint fills the empty lower
    // frame in shots 1, 4, 5 without hiding anyone's feet. Paint sits on the paving
    // (top y 0.03) as 0.03 m boxes at y 0.045. Positions verified with proj_check:
    // each marking lands in its shot's visible bottom band (sy 0.78-1.0). ----
    const hopM = ["#C85A4A", "#4A7AC8", "#E8B84A", "#5A9A5A"].map((c, i) => lam(`hop${i}`, () => ({ color: c })));
    const hopCourt = (x0: number, z0: number, cols: number, rows: number) => {
      const cell = 0.4, gap = 0.03;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(cell, 0.03, cell), hopM[(r * cols + c) % 4]);
        box.position.set(x0 + c * (cell + gap) + cell / 2, 0.045, z0 + r * (cell + gap) + cell / 2);
        box.receiveShadow = true; R.add(box);
      }
    };
    // shot 1: school-yard court in front of the narrator's walk lane (x -9.6..-8.4, z 0.9..2.1).
    // The narrator walks at z 2, so the north row sits just at/behind his feet; the south
    // rows are the visible bottom band. 3x3 cells of 0.4 m with paving showing in the gaps.
    hopCourt(-9.6, 0.9, 3, 3);
    // shot 5: yard court in front of the narrator (x 7.0..8.6, z 2.2..3.4), just south of
    // his feet (8, 2); the DOF blurs it into soft coloured patches, still breaking the cream.
    hopCourt(7.0, 2.2, 4, 3);
    // shot 1: painted yard line behind the narrator's walk lane (z 2.7, x -10.5..-8.5),
    // filling the bottom-right corner behind his legs.
    const yardLineM = lam("yardLine", () => ({ color: "#E8D88A" }));
    const yardLine = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.03, 0.12), yardLineM);
    yardLine.position.set(-9.5, 0.045, 2.7); yardLine.receiveShadow = true; R.add(yardLine);
    // shot 4/22: delivery zone in front of the kitchen (x 17.8..19.6, z 3.9..4.8),
    // south of the food crates, below the narrator's feet.
    // 2026-12-02 fix round 2 (batch 4): the pale tint + darker border read in shot 22
    // as a big EMPTY yellow frame lying on the paving. Replaced by a hopscotch court
    // in the same footprint (same yard language as shots 1/7/8/9/12, no empty frame):
    // shot 4 keeps the same cameras, so its foreground reads the same way.
    hopCourt(17.9, 3.95, 4, 2);
    // potted shrubs (2026-12-02 fix round 3): terracotta pot + small bush, 0.6 m tall,
    // 4-6 m from the shot-1/4 cameras so they read as pots, not the giant blobs a
    // 3 m foreground object becomes. Shot 1 left edge, shot 4 left edge.
    const potM = lam("potTerra", () => ({ color: "#B86A3A" }));
    const mkPot = (x: number, z: number, seed: number) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.28, 10), potM);
      pot.position.set(x, 0.14, z); pot.receiveShadow = true; R.add(pot);
      const bush = mkTree("bush", 0.35, seed);
      bush.position.set(x, 0.28, z); R.add(bush);
    };
    mkPot(-7, 2.2, SEED + 4101);
    mkPot(22, 4.6, SEED + 4102);
    // ---- batch 2 foreground fill (2026-12-02 fix round 3): the board shots (8, 9, 12)
    // and the lunch-table shot (7) had 35-40% empty paving in the lower band, and the
    // cameras cannot move closer without cutting the boards. Same flat-paint trick as
    // batch 1: hopscotch courts + yard lines in the visible bottom band (sy 0.75-1.0,
    // verified with proj_check), plus a potted shrub in front of each board to break
    // the paving between the board's bottom edge and the court. None of these covers
    // a narrator's feet or a board: shot-7 court sits south of the narrator's feet
    // (z 2.0..2.83 vs feet z 3.2), the board courts sit west/east of the narrators'
    // feet, and the board pots sit 3.5 m south of the boards. The courts also fill
    // the same band in the later board shots that reuse these boards (26, 34, 13, 14).
    hopCourt(-6.4, 2.0, 4, 2); // shot 7: in front of the lunch table (x -6.4..-5.17, z 2.0..2.83)
    hopCourt(11.0, 1.6, 4, 4); // shots 8/9: data board yard (x 11.0..12.72, z 1.6..3.32)
    hopCourt(-14.2, 1.6, 4, 4); // shot 12: budget board yard (x -14.2..-12.48, z 1.6..3.32)
    // shot 29 foreground (2026-12-02 batch 5): the long west glide ends at the
    // clinic, and the camera looks north-west, so the bottom band is the open
    // yard paving at x -25..-12, z 0..3, which had no dressing (~35% empty).
    // A court at (-20, 0.3) fills that band at the still (sx 0.24..1.0,
    // sy 0.74..0.89, verified with proj_check_b5.py). It sits 1 m south of
    // the narrator's walk lane (z 3), so his feet stay clear, and it is out
    // of frame in shots 18/25/30.
    hopCourt(-20, 0.3, 4, 4); // shot 29: yard west of the school (x -20..-18.28, z 0.3..2.02)
    const boardLine = (x0: number, z0: number) => {
      const ln = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.03, 0.12), yardLineM);
      ln.position.set(x0, 0.045, z0); ln.receiveShadow = true; R.add(ln);
    };
    boardLine(11.8, 1.2); // shots 8/9: pale line across the very bottom of the frame
    boardLine(-13.8, 1.2); // shot 12: same, budget board yard
    mkPot(12.5, 5.0, SEED + 4103); // shots 8/9: potted shrub in front of the data board
    mkPot(-13.5, 5.0, SEED + 4104); // shot 12: potted shrub in front of the budget board
    // ---- batch 2 fix round 4: the middle band between the board legs and the hopscotch
    // court (sy ~0.62-0.76 in shots 8/9, ~0.62-0.66 in shot 12) was plain cream paving.
    // Same language as the clinic bed: a low soil bed with tiny petal flowers, plus a
    // second yard line behind it (z 7.0: behind the shot-9 narrator's feet at z 5.5,
    // in front of the board posts at z 8.5). Verified with proj_check: bed sx 0.33-0.49,
    // sy 0.65-0.72; line spans sx 0.06-0.79 at sy 0.66-0.74. Same dressing shows in the
    // later board shots that reuse these boards (13, 14, 26, 34).
    const yardBedM = lam("yardBed", () => ({ color: "#4A3226" }));
    const yardStemM = lam("yardStem", () => ({ color: "#3A7A3A" }));
    const yardPetalM = ["#C83A2E", "#E8A83A", "#F4F1EA", "#D85A8A"].map((c, i) => lam(`yardPetal${i}`, () => ({ color: c })));
    const yardCentreM = lam("yardCentre", () => ({ color: "#E8C84A" }));
    const flowerBed = (x0: number, z0: number) => {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.6), yardBedM);
      bed.position.set(x0, 0.04, z0); bed.receiveShadow = true; R.add(bed);
      const spots: [number, number][] = [[-0.6, -0.12], [-0.35, 0.12], [-0.1, -0.12], [0.15, 0.12], [0.4, -0.12], [0.62, 0.12], [-0.48, 0.02], [0.28, -0.02]];
      spots.forEach(([dx, dz], i) => {
        const fx = x0 + dx, fz = z0 + dz;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 5), yardStemM);
        stem.position.set(fx, 0.1, fz); R.add(stem);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + i * 0.7;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 4), yardPetalM[i % 4]);
          petal.scale.set(1, 0.35, 0.62);
          petal.position.set(fx + Math.cos(a) * 0.026, 0.175, fz + Math.sin(a) * 0.026);
          petal.rotation.y = -a;
          R.add(petal);
        }
        const centre = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), yardCentreM);
        centre.position.set(fx, 0.185, fz); R.add(centre);
      });
    };
    flowerBed(12, 6.2); // shots 8/9: data board yard
    flowerBed(-13, 6.2); // shot 12: budget board yard
    boardLine(11.8, 7.0); // shots 8/9: second yard line across the middle band
    boardLine(-13.8, 7.0); // shot 12: same, budget board yard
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
    // 2026-12-02 fix round 2 (batch 4): the Lambert hills at 235-335 m were ~80%
    // fogged (fog far 300) and read as a pale band, not hills (shot 20). Now flat
    // MeshBasicMaterial with fog:false in two darker greens, closer and taller, so
    // they read as solid layered hills from every horizon shot (20, 18).
    const hillM1 = new THREE.MeshBasicMaterial({ color: "#3F6B41", fog: false });
    const hillM2 = new THREE.MeshBasicMaterial({ color: "#6A9A7A", fog: false });
    const hillR = rng(SEED + 3000);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.35, d = 200 + hillR() * 30;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM1);
      hill.scale.set(120 + hillR() * 60, 38 + hillR() * 22, 70 + hillR() * 30);
      hill.position.set(Math.cos(a) * d, -4, Math.sin(a) * d);
      R.add(hill);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.9, d = 260 + hillR() * 30;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM2);
      hill.scale.set(150 + hillR() * 70, 47 + hillR() * 23, 80 + hillR() * 30);
      hill.position.set(Math.cos(a) * d, -6, Math.sin(a) * d);
      R.add(hill);
    }
    // trees: north deep band (z 24..48, behind the buildings) + south band (z -45..-12, behind the cameras)
    // plus fixed shade trees at the yard edges and along the road.
    // Deep band kept short (4-6.5 m) and far north so no canopy pokes above the rooflines into the
    // top-label band.
    const tr = rng(SEED);
    const kinds: VegKind[] = ["round", "fat", "tall", "round", "tall", "cone"];
    for (let i = 0; i < 40; i++) {
      const zone = i % 2;
      const x = -70 + tr() * 150, z = zone === 0 ? 24 + tr() * 24 : -45 + tr() * 33;
      const kind = kinds[Math.floor(tr() * kinds.length)], h = 4 + tr() * 2.5;
      const t = mkTree(kind, h, SEED + 100 + i);
      t.position.set(x, 0, z); t.rotation.y = tr() * 6.28;
      R.add(t);
    }
    // 2026-12-02 fix round 3: the (38, 8.5) tree's canopy edge poked into shot 4's left
    // edge as a cut green blob (trunk sx -0.02, canopy west edge sx +0.01). Moved 5 m east
    // to (43, 8.5), in front of the old block's west end: trunk sx -0.11, canopy fully out.
    // 2026-12-02 fix round 2 (batch 4): at (43, 8.5) the tree sat dead centre of shot 20,
    // its 4.6 m canopy hiding the old block behind the SIAGA BENCANA sign. Moved west
    // to (39, 8.5) and shrunk to 3.2 m: in shot 20 it sits left of centre, clear of the
    // sign and narrator; in shots 11/16/17 it falls out of frame (verified by azimuth
    // against each camera axis), removing the canopy-edge residual there too.
    for (const [sx, sz, sh] of [[-24, 8.5, 5.0], [39, 8.5, 3.2], [-24, -9.5, 4.6], [-10, -9.5, 5.0], [8, -9.5, 4.6], [20, -9.5, 4.8]] as const) {
      const t = mkTree("round", sh, SEED + 900 + Math.round(sx * 10 + sz));
      t.position.set(sx, 0, sz);
      R.add(t);
    }
    // bushes on the verges
    const br = rng(SEED + 31);
    for (let i = 0; i < 24; i++) {
      const x = -65 + br() * 145, z = br() < 0.5 ? -42 + br() * 30 : 21 + br() * 22;
      const bush = mkTree("bush", 0.9 + br() * 0.8, SEED + 500 + i);
      bush.position.set(x, 0, z);
      R.add(bush);
    }
    // foreground bushes for the yard shots (verge between road and yard, z -2.5..-0.5,
    // kept out of the gate lane x -6..4 so the shot-6 camera lane stays clear)
    for (const [bx, bz, bs] of [[-17, -2.5, 1.0], [-9, -1, 0.9], [8, -1.5, 1.2], [14, -1, 1.0]] as const) {
      const bush = mkTree("bush", bs, SEED + 840 + Math.round(bx * 10 + bz));
      bush.position.set(bx, 0, bz);
      R.add(bush);
    }
    // shot 11 grass fill (2026-12-02 fix round 4): mkTree("bush", 0.9) is ~1.5 m wide of
    // lime-green lobes; at 3-5 m from the s11B camera it filled a quarter of the frame
    // like a green balloon. Replaced by low dark shrubs: 0.45 m tall, 0.8 m wide,
    // flattened lobes in muted dark green (#4F7038). Same three positions as round 3b
    // (verified: the narrator's feet stay clear, sx 0.537, sy 0.857).
    const shrubM = lam("shrubDark", () => ({ color: "#4F7038" }));
    const shrub = (x: number, z: number, seed: number) => {
      const r = rng(seed);
      for (const [dx, dy, dz, rad] of [[0, 0.22, 0, 0.32], [-0.22, 0.16, 0.08, 0.24], [0.22, 0.15, -0.06, 0.22]] as const) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), shrubM);
        m.scale.set(rad, rad * 0.62, rad);
        m.position.set(x + dx, dy, z + dz);
        m.rotation.y = r() * 6.28;
        R.add(m);
      }
    };
    shrub(51, 2, SEED + 861);
    shrub(52.5, 3, SEED + 862);
    shrub(49, 6.5, SEED + 863);
    // shot 20 foreground (2026-12-02 batch 4): the SIAGA BENCANA sign sits 12 m
    // north of the road; the grass between the camera and the sign is empty.
    // Two low dark shrubs flank the sightline (verified with proj_check_b4:
    // sx 0.75/0.17, sy 0.76-0.80, clear of the narrator at (43, 2) and the sign).
    shrub(43, -0.5, SEED + 864);
    shrub(45.5, 0.5, SEED + 865);
    // shot 24 foreground (2026-12-02 fix round 2): the grass east of the kitchen was
    // ~35% empty in the still (over the 25% limit). A flower bed right of the
    // narrator's feet (35.5, 7: ~12 deg right of him from the crates camera, clear of
    // his feet) breaks the grass. (A potted shrub at (36.5, 5) was tried first: it sat
    // 17 deg off axis, just outside the right edge, and only a cut dark blob poked
    // into the corner, so it was removed; the bed alone fills the band.)
    flowerBed(35.5, 7);

    // ---- shared materials + window helper (windows sit on front walls facing -z) ----
    const darkWin = lam("darkWin", () => ({ color: "#241f1c", side: THREE.DoubleSide }));
    const winFrameM = lam("winFrame", () => ({ color: "#7A5A38" }));
    const winGlassM = new THREE.MeshBasicMaterial({ color: "#FFC46B", side: THREE.DoubleSide });
    const winShineM = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const curtainM = new THREE.MeshBasicMaterial({ color: "#E8DCC8", side: THREE.DoubleSide });
    const postM = lam("postWood", () => ({ color: "#6e4b33" }));
    const schoolWin = (x0: number, x1: number, y0: number, y1: number, wz: number, style: "lit" | "curtain" | "reflect") => {
      b.add(quad(V(x0, y0, wz), V(x1, y0, wz), V(x1, y1, wz), V(x0, y1, wz)), darkWin);
      for (const [fx0, fx1, fy0, fy1] of [
        [x0 - 0.09, x0, y0 - 0.09, y1 + 0.09],
        [x1, x1 + 0.09, y0 - 0.09, y1 + 0.09],
        [x0 - 0.09, x1 + 0.09, y1, y1 + 0.09],
        [x0 - 0.09, x1 + 0.09, y0 - 0.09, y0],
      ] as const) b.add(boxGeo(V(fx0, fy0, wz - 0.05), V(fx1, fy1, wz + 0.01)), winFrameM);
      b.add(boxGeo(V(x0 - 0.14, y0 - 0.16, wz - 0.06), V(x1 + 0.14, y0 - 0.08, wz + 0.02)), winFrameM); // sill
      const wcx = (x0 + x1) / 2, wcy = (y0 + y1) / 2, ww = x1 - x0, wh = y1 - y0;
      if (style === "lit") {
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww - 0.06, wh - 0.06), winGlassM);
        glass.position.set(wcx, wcy, wz - 0.02); glass.rotation.y = Math.PI; R.add(glass);
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, wh + 0.05), winShineM);
        shine.position.set(wcx - 0.18, wcy, wz - 0.03); shine.rotation.z = 0.45; shine.rotation.y = Math.PI; R.add(shine);
      } else if (style === "curtain") {
        const c1 = new THREE.Mesh(new THREE.PlaneGeometry((ww - 0.1) / 2, wh - 0.06), curtainM);
        c1.position.set(wcx - (ww - 0.1) / 4 - 0.02, wcy, wz - 0.02); c1.rotation.y = Math.PI; R.add(c1);
        const c2 = new THREE.Mesh(new THREE.PlaneGeometry((ww - 0.1) / 2, wh - 0.06), curtainM);
        c2.position.set(wcx + (ww - 0.1) / 4 + 0.02, wcy, wz - 0.02); c2.rotation.y = Math.PI; R.add(c2);
        const rod = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.05, 0.03), winFrameM);
        rod.position.set(wcx, y1 - 0.12, wz - 0.02); R.add(rod);
      } else {
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, wh + 0.05), winShineM);
        shine.position.set(wcx - 0.18, wcy, wz - 0.03); shine.rotation.z = 0.45; shine.rotation.y = Math.PI; R.add(shine);
      }
    };

    // ---- school building (x -18..18, z 12..20): cream walls, red-brown tiled roof ----
    // Front wall built in segments so the doorway is a real opening: the main block sits 1 m
    // back (z 13..20), the front wall is at z 12, and the doorway alcove (x -1..1, z 12..13)
    // shows a dark interior with a green blackboard on its back wall.
    const schoolM = lam("schoolWall", () => ({ color: "#E8DCC0" }));
    const schoolRoofM = lam("schoolRoof", () => ({ map: roofHD("#8A4A3A", true), side: THREE.DoubleSide }));
    b.add(boxGeo(V(-18, 0, 13), V(18, 5.2, 20), 0), schoolM); // main block (set back)
    b.add(boxGeo(V(-18, 0, 11.9), V(-1, 5.2, 12.1), 0), schoolM); // front wall, left of door
    b.add(boxGeo(V(1, 0, 11.9), V(18, 5.2, 12.1), 0), schoolM); // front wall, right of door
    b.add(boxGeo(V(-1, 2.6, 11.9), V(1, 5.2, 12.1), 0), schoolM); // lintel above the door
    // sloped tiled roof: ridge along x at z 16, eaves z 11.8 / 20.2, ridge y 7.0, eave y 5.2
    b.add(quad(V(-18.4, 5.2, 11.8), V(18.4, 5.2, 11.8), V(18.4, 7.0, 16), V(-18.4, 7.0, 16), 2, 1), schoolRoofM);
    b.add(quad(V(18.4, 5.2, 20.2), V(-18.4, 5.2, 20.2), V(-18.4, 7.0, 16), V(18.4, 7.0, 16), 2, 1), schoolRoofM);
    // doorway alcove: dark interior + green blackboard on the back wall (z 12.96)
    const darkInM = lam("darkInterior", () => ({ color: "#3A3230", side: THREE.DoubleSide }));
    b.add(quad(V(-1, 0, 12.98), V(1, 0, 12.98), V(1, 2.6, 12.98), V(-1, 2.6, 12.98)), darkInM);
    const boardGreenM = new THREE.MeshBasicMaterial({ color: "#2E5A3A", side: THREE.DoubleSide });
    const blackboard = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), boardGreenM);
    blackboard.position.set(0, 1.8, 12.95); blackboard.rotation.y = Math.PI; R.add(blackboard);
    // school sign above the door
    const schTex = signTex("schoolSign", 1024, 192, "#2E5A3A", "#FFFFFF", [{ t: "SEKOLAH DASAR NEGERI", px: 62 }]);
    const schSign = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.4), new THREE.MeshBasicMaterial({ map: schTex }));
    schSign.position.set(1, 4.3, 11.88); schSign.rotation.y = Math.PI; R.add(schSign); // x 1 (was 0): the column hid the "SE" in shot 1
    // school windows on the front wall (z 11.98), alternating glass
    // NOTE (2026-12-02): windows at z 11.88, 0.02 in front of the front-wall face
    // (z 11.9). They were at 11.98, embedded INSIDE the wall (11.9..12.1), so they never
    // rendered and the wall read as flat grey in shots 1 and 3.
    schoolWin(-14.5, -12.5, 1.6, 3.0, 11.88, "lit");
    schoolWin(-10.5, -8.5, 1.6, 3.0, 11.88, "curtain");
    schoolWin(-6.5, -4.5, 1.6, 3.0, 11.88, "reflect");
    schoolWin(4.5, 6.5, 1.6, 3.0, 11.88, "lit");
    schoolWin(8.5, 10.5, 1.6, 3.0, 11.88, "curtain");
    schoolWin(12.5, 14.5, 1.6, 3.0, 11.88, "reflect");
    // two classroom posters on the front wall (2026-12-02 foreground fix): they fill the
    // flat grey wall in the close shot-3 framing, flanking the window at x -6.5..-4.5.
    // Planes at z 11.86, in front of the wall face (z 11.9), facing -z like the school sign.
    const poster1Tex = signTex("posterJadwal", 512, 320, "#F4F1EA", "#2E5A3A", [{ t: "JADWAL PIKET", px: 52 }, { t: "SENIN - JUMAT", px: 34 }]);
    const poster1 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: poster1Tex }));
    poster1.position.set(-4.0, 3.2, 11.86); poster1.rotation.y = Math.PI; R.add(poster1);
    const poster2Tex = signTex("posterUmum", 512, 320, "#F4F1EA", "#8A4A2A", [{ t: "PENGUMUMAN", px: 52 }, { t: "UPACARA SENIN", px: 34 }]);
    const poster2 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: poster2Tex }));
    poster2.position.set(-6.8, 3.2, 11.86); poster2.rotation.y = Math.PI; R.add(poster2);
    // terrace slab (x -18..18, z 9..12, y 0..0.4) + columns on the terrace edge (z 9.5)
    const terraceM = lam("terrace", () => ({ color: "#C8BFA8" }));
    b.add(boxGeo(V(-18, 0, 9), V(18, 0.4, 12), 0), terraceM);
    const colM = lam("schoolCol", () => ({ color: "#F4F1EA" }));
    for (const cx of [-16, -10, 8, 16]) { // no column at 0: it stood in front of the door and hid part of the school sign in shot 1
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.8, 10), colM);
      col.position.set(cx, 2.8, 9.5); col.castShadow = true;
      R.add(col);
    }
    // desks on the terrace (x -7, -5, -3 at z 10.4): children stand behind them (z 11.1)
    // facing the camera, trays on the desks in front of them.
    const deskM = lam("desk", () => ({ color: "#8A6A4A" }));
    const trayM = lam("tray", () => ({ color: "#F4F1EA" }));
    const foodCols = ["#FFFFFF", "#5A9A44", "#E8A83A"];
    for (const [dx, fi] of [[-7, 0], [-5, 1], [-3, 2]] as const) {
      b.add(boxGeo(V(dx - 0.6, 1.0, 10.1), V(dx + 0.6, 1.08, 10.7), 0), deskM); // top
      for (const [lx, lz] of [[dx - 0.5, 10.2], [dx + 0.5, 10.2], [dx - 0.5, 10.6], [dx + 0.5, 10.6]] as const)
        b.add(boxGeo(V(lx - 0.04, 0.4, lz - 0.04), V(lx + 0.04, 1.0, lz + 0.04), 0), deskM); // legs
      b.add(boxGeo(V(dx - 0.28, 1.08, 10.25), V(dx + 0.28, 1.13, 10.55), 0), trayM); // lunch tray
      const fm = new THREE.MeshLambertMaterial({ color: foodCols[fi % 3] });
      const food = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.14), fm);
      food.position.set(dx, 1.16, 10.4); R.add(food);
    }
    // flag pole + red-white flag at (-16, 10.5), in front of the school (sways in update)
    const poleM = lam("pole", () => ({ color: "#8A8A8A" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), poleM);
    pole.position.set(-16, 3.5, 10.5); R.add(pole);
    const flagTex = ctex("flagID", 256, 160, (g) => {
      g.fillStyle = "#C82A2A"; g.fillRect(0, 0, 256, 80);
      g.fillStyle = "#F4F1EA"; g.fillRect(0, 80, 256, 80);
    });
    this.flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide }));
    this.flag.position.set(-15.25, 6.4, 10.5);
    R.add(this.flag);

    // ---- lunch table in the yard (x -10..-2, z 4.8..5.6): long table + benches + trays ----
    const tableM = lam("lunchTable", () => ({ color: "#A8763E" }));
    b.add(boxGeo(V(-10, 0.72, 4.8), V(-2, 0.8, 5.6), 0), tableM); // top
    for (const [lx, lz] of [[-9.5, 5.0], [-2.5, 5.0], [-9.5, 5.4], [-2.5, 5.4]] as const)
      b.add(boxGeo(V(lx - 0.06, 0, lz - 0.06), V(lx + 0.06, 0.72, lz + 0.06), 0), tableM);
    b.add(boxGeo(V(-10, 0.42, 4.2), V(-2, 0.48, 4.5), 0), tableM); // south bench
    b.add(boxGeo(V(-10, 0.42, 5.9), V(-2, 0.48, 6.2), 0), tableM); // north bench
    for (let i = 0; i < 4; i++) {
      const tx = -9 + i * 2;
      b.add(boxGeo(V(tx - 0.28, 0.8, 5.05), V(tx + 0.28, 0.85, 5.35), 0), trayM); // tray
      const fm = new THREE.MeshLambertMaterial({ color: foodCols[i % 3] });
      const food = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.14), fm);
      food.position.set(tx, 0.88, 5.2); R.add(food);
      const cupM = new THREE.MeshLambertMaterial({ color: "#3A7AC8" });
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 8), cupM);
      cup.position.set(tx + 0.45, 0.88, 5.2); R.add(cup);
    }
    // stack of clean trays on the table's north edge (shot 31: the narrator
    // counts trays on his fingers; the stack is the thing he points at).
    // At (-4, 5.45): clear of the cups (x -4.55/-2.55, z 5.2), the books
    // (x -6.45..-5.95) and the fruit (x -3.0..-2.75, z 5.25..5.38).
    // 2026-12-02 (batch 6 fix): all four trays in one white material merged
    // into a single flat white box from the camera; alternating white and
    // pale grey-blue layers so the stack reads as stacked trays.
    const trayM2 = lam("tray2", () => ({ color: "#C9D2D8" }));
    for (let i = 0; i < 4; i++)
      b.add(boxGeo(V(-4.28, 0.8 + i * 0.035, 5.32), V(-3.72, 0.835 + i * 0.035, 5.58), 0), i % 2 ? trayM2 : trayM);
    // extra set-dressing so the table reads as a set lunch table in the close shot-3
    // framing (2026-12-02 foreground fix): a water jug, a book stack and fruit in the
    // gaps between the four place settings.
    const jugM = new THREE.MeshLambertMaterial({ color: "#E8762A" });
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 10), jugM);
    jug.position.set(-8.2, 0.93, 5.42); R.add(jug);
    const bookM1 = lam("bookRed", () => ({ color: "#C83A2E" }));
    const bookM2 = lam("bookBlue", () => ({ color: "#2A5AC8" }));
    b.add(boxGeo(V(-6.45, 0.8, 5.05), V(-5.95, 0.86, 5.3), 0), bookM1);
    b.add(boxGeo(V(-6.4, 0.86, 5.08), V(-6.0, 0.91, 5.27), 0), bookM2);
    const fruitM = new THREE.MeshLambertMaterial({ color: "#E8A83A" });
    // 2026-12-02 fix round 3: moved to the table's east end (was x -3.85/-3.7/-3.95,
    // where the shot-7 camera put the three yellow balls exactly at the teacher's waist,
    // reading as hands holding fruit). Now clear of every character in shots 1, 3, 7.
    for (const [fx, fz] of [[-2.9, 5.25], [-2.75, 5.35], [-3.0, 5.38]] as const) {
      const fr = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), fruitM);
      fr.position.set(fx, 0.9, fz); R.add(fr);
    }

    // ---- SPPG kitchen (x 24..36, z 10..18): white walls, grey roof, chimney + steam ----
    const kitM = lam("kitchenWall", () => ({ color: "#F0EDE4" }));
    const kitRoofM = lam("kitchenRoof", () => ({ color: "#6A6A72" }));
    b.add(boxGeo(V(24, 0, 10), V(36, 4.0, 18), 0), kitM);
    b.add(boxGeo(V(23.7, 4.0, 9.7), V(36.3, 4.4, 18.3), 0), kitRoofM);
    // door on the front wall (z 10) at x 28..30, dark quad facing south
    const doorM = lam("kitDoor", () => ({ color: "#5A3A26", side: THREE.DoubleSide }));
    b.add(quad(V(28, 0.1, 9.98), V(30, 0.1, 9.98), V(30, 2.6, 9.98), V(28, 2.6, 9.98)), doorM);
    schoolWin(25, 27, 1.4, 2.6, 9.98, "lit");
    schoolWin(32, 34, 1.4, 2.6, 9.98, "curtain");
    const kitTex = signTex("kitchenSign", 768, 192, "#2E7A6B", "#FFFFFF", [{ t: "DAPUR SPPG", px: 84 }]);
    const kitSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: kitTex }));
    kitSign.position.set(30, 3.3, 9.88); kitSign.rotation.y = Math.PI; R.add(kitSign);
    // chimney + steam puffs above it (animated in update)
    b.add(boxGeo(V(33.6, 4.4, 11.6), V(34.4, 5.9, 12.4), 0), lam("chimney", () => ({ color: "#8A7A72" })));
    const steamM = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), steamM.clone());
      puff.position.set(34, 6.3 + i * 0.5, 12);
      puff.layers.set(NOINK);
      this.steam.push(puff); this.steamBase.push(i * 0.33); R.add(puff);
    }
    // serving counter by the door + stacked lunch boxes + food crates
    const counterM = lam("kitCounter", () => ({ color: "#8A6A4A" }));
    b.add(boxGeo(V(25.5, 0, 8.6), V(31.5, 1.0, 9.4), 0), counterM);
    const boxM = lam("lunchBox", () => ({ color: "#3A7AC8" }));
    const boxM2 = lam("lunchBox2", () => ({ color: "#C83A2E" }));
    for (let i = 0; i < 3; i++) {
      b.add(boxGeo(V(26 + i * 0.9, 1.0, 8.8), V(26.7 + i * 0.9, 1.35, 9.2), 0), i % 2 ? boxM2 : boxM);
      b.add(boxGeo(V(26 + i * 0.9, 1.35, 8.8), V(26.7 + i * 0.9, 1.6, 9.2), 0), i % 2 ? boxM : boxM2);
    }
    const crateM = lam("crate", () => ({ color: "#A8763E" }));
    for (const [cx, cz] of [[24.5, 9.3], [33.5, 9.3], [35.8, 10.5]] as const) {
      b.add(boxGeo(V(cx - 0.45, 0, cz - 0.45), V(cx + 0.45, 0.5, cz + 0.45), 0), crateM);
      b.add(boxGeo(V(cx - 0.4, 0.5, cz - 0.4), V(cx + 0.4, 0.85, cz + 0.4), 0), crateM);
    }
    // two food crates in the yard in front of the kitchen (2026-12-02 foreground fix):
    // from the closer shot-4 camera they sit in the lower frame as the foreground layer.
    // Single-height (0.5 m), ~6 m from the camera: at (18.5, 4.0) / (19.8, 4.6) they were
    // 3.2 m away and filled the bottom third as giant orange blocks cropped by the frame edge.
    for (const [cx, cz] of [[21, 5.5], [22.5, 6.5]] as const)
      b.add(boxGeo(V(cx - 0.45, 0, cz - 0.45), V(cx + 0.45, 0.5, cz + 0.45), 0), crateM);

    // ---- clinic / puskesmas (x -36..-24, z 10..18): pale green walls, bench outside ----
    const clinM = lam("clinicWall", () => ({ color: "#B8D8C0" }));
    const clinRoofM = lam("clinicRoof", () => ({ color: "#5A7A6A" }));
    b.add(boxGeo(V(-36, 0, 10), V(-24, 4.5, 18), 0), clinM);
    b.add(boxGeo(V(-36.3, 4.5, 9.7), V(-23.7, 4.9, 18.3), 0), clinRoofM);
    b.add(quad(V(-31, 0.1, 9.98), V(-29, 0.1, 9.98), V(-29, 2.6, 9.98), V(-31, 2.6, 9.98)), doorM);
    schoolWin(-35, -33, 1.4, 2.6, 9.98, "lit");
    schoolWin(-27, -25, 1.4, 2.6, 9.98, "curtain");
    const clinTex = signTex("clinicSign", 768, 192, "#2E6B5A", "#FFFFFF", [{ t: "PUSKESMAS", px: 84 }]);
    const clinSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: clinTex }));
    clinSign.position.set(-30, 3.6, 9.88); clinSign.rotation.y = Math.PI; R.add(clinSign);
    // waiting bench in front of the clinic (z 9.0); the queue stands at z 8.0, in front of it
    b.add(boxGeo(V(-32.5, 0.42, 8.8), V(-27.5, 0.5, 9.2), 0), tableM);
    b.add(boxGeo(V(-32.5, 0.5, 9.2), V(-27.5, 1.0, 9.3), 0), tableM); // backrest
    for (const bx of [-32.2, -27.8]) b.add(boxGeo(V(bx - 0.06, 0, 8.85), V(bx + 0.06, 0.42, 9.15), 0), tableM);
    // flower bed on the grass east of the clinic path (2026-12-02 fix round 3):
    // the 5 lollipop flowers (0.35 m stems + 0.09 m ball heads at z 5.8-6.5, nearly the
    // narrator's depth) read as lollipops and one sat in front of his legs. Replaced by a
    // low soil bed (z 4.6-5.2, 1-1.5 m south of the narrator, so it projects BELOW his
    // feet at sy 0.85-1.0) with short petal-cluster flowers: 0.1 m stems, 0.1 m heads of
    // 5 flat petals + centre dot, leaves at the base. Nothing above 0.2 m, nothing in
    // front of anyone's legs. (A bush was tried here first at (-27, 5): 3 m from the
    // camera it filled the bottom 30% as a giant green blob and hid the narrator's feet,
    // so it was removed; the narrow portrait FOV leaves no in-frame spot for a bush
    // between the camera and the queue that does not hide someone's legs.)
    const bedM = lam("flowerBed", () => ({ color: "#4A3226" }));
    b.add(boxGeo(V(-28.3, 0, 4.6), V(-26.7, 0.08, 5.2), 0), bedM);
    const stemM = lam("flowerStem", () => ({ color: "#3A7A3A" }));
    const leafM = lam("flowerLeaf", () => ({ color: "#3A7A3A" }));
    const petalCols = ["#C83A2E", "#E8A83A", "#F4F1EA", "#D85A8A"];
    const petalM = petalCols.map((c, i) => lam(`petal${i}`, () => ({ color: c })));
    const centreM = lam("flowerCentre", () => ({ color: "#E8C84A" }));
    const flowerSpots = [[-28.1, 4.78], [-27.85, 5.02], [-27.6, 4.75], [-27.35, 5.05], [-27.1, 4.78], [-26.85, 5.02], [-27.95, 4.9], [-27.2, 4.92]] as const;
    for (let i = 0; i < flowerSpots.length; i++) {
      const [fx, fz] = flowerSpots[i];
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 5), stemM);
      stem.position.set(fx, 0.05, fz); R.add(stem);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + i * 0.7;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 4), petalM[i % 4]);
        petal.scale.set(1, 0.35, 0.62);
        petal.position.set(fx + Math.cos(a) * 0.026, 0.125, fz + Math.sin(a) * 0.026);
        petal.rotation.y = -a;
        R.add(petal);
      }
      const centre = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), centreM);
      centre.position.set(fx, 0.135, fz); R.add(centre);
      for (const la of [i * 1.3, i * 1.3 + 2.1]) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), leafM);
        leaf.scale.set(1.4, 0.25, 0.6);
        leaf.position.set(fx + Math.cos(la) * 0.045, 0.05, fz + Math.sin(la) * 0.045);
        leaf.rotation.y = -la;
        R.add(leaf);
      }
    }

    // ---- dilapidated classroom block (x 42..54, z 10..17): shabby, not destroyed ----
    // Weathered plaster, a sagging roof (east end drops 0.5 m), a cracked wall and a
    // loose shutter. No rubble, no collapse.
    const oldM = lam("oldWall", () => ({ color: "#B0A080" }));
    const oldRoofM = lam("oldRoof", () => ({ map: roofHD("#7A6A5A", true), side: THREE.DoubleSide }));
    b.add(boxGeo(V(42, 0, 10), V(54, 4.2, 17), 0), oldM);
    b.add(quad(V(41.6, 4.2, 9.8), V(48, 4.2, 9.8), V(48, 5.6, 13.5), V(41.6, 5.6, 13.5), 2, 1), oldRoofM);
    b.add(quad(V(48, 3.7, 9.8), V(54.4, 3.7, 9.8), V(54.4, 5.1, 13.5), V(48, 5.6, 13.5), 2, 1), oldRoofM); // sagging east slope
    b.add(quad(V(54.4, 3.7, 17.2), V(48, 3.7, 17.2), V(48, 5.6, 13.5), V(54.4, 5.1, 13.5), 2, 1), oldRoofM);
    b.add(quad(V(41.6, 4.2, 17.2), V(48, 4.2, 17.2), V(48, 5.6, 13.5), V(41.6, 5.6, 13.5), 2, 1), oldRoofM);
    // crack on the front wall + broken window with a loose shutter
    // 2026-12-02 fix round 4: the single 0.16 m straight bar (round 3) read as a black
    // rod floating on the wall. A real crack is a thin jagged line that hugs the plaster:
    // short segments (0.05 m wide, tapering to 0.03) zigzagging down from just under the
    // roofline, plus two short branches, in weathered brown-grey (#5A4632) instead of
    // near-black, set flush with the wall face (z 9.99) so it reads as IN the plaster.
    // Path verified with proj_check: sx 0.67..0.79, sy 0.37..0.64, right of the
    // narrator's head (sx <= 0.63) and left of the door (sx >= 0.83).
    const crackM = lam("crack", () => ({ color: "#5A4632" }));
    const crackSeg = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.02), crackM);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 9.99);
      m.rotation.z = Math.atan2(-dx, dy);
      R.add(m);
    };
    const crackPath: [number, number][] = [[45.6, 3.9], [45.2, 3.3], [45.6, 2.8], [45.1, 2.2], [45.5, 1.7], [45.0, 1.1], [45.4, 0.5]];
    crackPath.forEach(([x, y], i) => { if (i) crackSeg(crackPath[i - 1][0], crackPath[i - 1][1], x, y, 0.05 - i * 0.003); });
    crackSeg(45.4, 2.6, 45.9, 2.5, 0.03); // branch toward the window
    crackSeg(45.3, 1.4, 44.9, 1.1, 0.03); // branch toward the door
    b.add(quad(V(49, 1.4, 9.98), V(51, 1.4, 9.98), V(51, 2.6, 9.98), V(49, 2.6, 9.98)), darkWin);
    const shutterM = lam("shutter", () => ({ color: "#7A5A38", side: THREE.DoubleSide }));
    const shutter = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), shutterM);
    shutter.position.set(48.4, 2.0, 9.9); shutter.rotation.y = Math.PI; shutter.rotation.z = 0.25; R.add(shutter);
    b.add(quad(V(43, 0.1, 9.98), V(44.5, 0.1, 9.98), V(44.5, 2.4, 9.98), V(43, 2.4, 9.98)), doorM);

    // ---- number boards (standing sign boards in the yard, facing south) ----
    const boardPostM = lam("boardPost", () => ({ color: "#4A3A2A" }));
    const board = (cx: number, tex: THREE.Texture, w: number, h: number) => {
      for (const px of [cx - w / 2 + 0.2, cx + w / 2 - 0.2])
        b.add(boxGeo(V(px - 0.08, 0, 8.5), V(px + 0.08, 1.0, 8.5), 0), boardPostM);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
      m.position.set(cx, 2.0, 8.44); m.rotation.y = Math.PI;
      R.add(m);
    };
    const dataTex = signTex("boardData", 1024, 640, "#F4F1EA", "#1A1A1A", [
      { t: "50.059 ORANG", px: 100 }, { t: "TERDAMPAK", px: 95 }, { t: "560 KEJADIAN", px: 95 }, { t: "SEPTEMBER 2026", px: 80 },
    ], "Poppins", 800); // batch 2: 4th line added so shot 09 reads the date fully; font Poppins ExtraBold per wowo
    board(12, dataTex, 3.6, 2.25);
    const budgetTex = signTex("boardBudget", 1024, 640, "#2E4A7A", "#FFFFFF", [
      { t: "APBN 2026", px: 110 }, { t: "335 TRILIUN", px: 120 }, { t: "RUPIAH", px: 110 },
    ], "Poppins", 800); // font Poppins ExtraBold per wowo
    board(-14, budgetTex, 3.6, 2.25);

    // ---- school gate (pillars at x -4/4, z -6) + SEKOLAH sign on the top beam ----
    const gateM = lam("gate", () => ({ color: "#E8DCC0" }));
    for (const px of [-4, 4]) b.add(boxGeo(V(px - 0.35, 0, -6.35), V(px + 0.35, 2.6, -5.65), 0), gateM);
    b.add(boxGeo(V(-4.35, 2.6, -6.35), V(4.35, 2.9, -5.65), 0), gateM); // top beam
    const gateTex = signTex("gateSign", 768, 192, "#2E5A3A", "#FFFFFF", [{ t: "SEKOLAH", px: 110 }]);
    const gateSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: gateTex }));
    gateSign.position.set(0, 3.35, -6.0); gateSign.rotation.y = Math.PI; R.add(gateSign);
    // 2026-12-02 (batch 6 fix): the north-facing plane above reads only from
    // outside the gate (shot 6 camera, north side). Shot 35's camera stands
    // south of the gate on the road, so from there the single-sided plane was
    // culled and the sign read as an empty black frame. A second plane facing
    // +z (south, toward the yard/road) makes SEKOLAH read from both sides.
    const gateSignS = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: gateTex }));
    gateSignS.position.set(0, 3.35, -5.99); gateSignS.rotation.y = 0; R.add(gateSignS);
    // low yard fence running from the gate pillars outward
    const fenceM = lam("fence", () => ({ color: "#C8BFA8" }));
    b.add(boxGeo(V(-22, 0.9, -6.2), V(-4.35, 1.1, -5.8), 0), fenceM);
    b.add(boxGeo(V(4.35, 0.9, -6.2), V(22, 1.1, -5.8), 0), fenceM);

    // ---- SIAGA BENCANA sign near the old block + LINGKUNGAN AMAN sign near the houses ----
    const siagaTex = signTex("siagaSign", 768, 512, "#F2C230", "#1A1A1A", [{ t: "SIAGA", px: 120 }, { t: "BENCANA", px: 100 }]);
    const siaga = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: siagaTex, side: THREE.DoubleSide }));
    siaga.position.set(44, 1.0, 4.0); siaga.rotation.y = Math.PI - 0.5; R.add(siaga);
    // 2026-12-02 (batch 5, shot 30): the sign moved west to x -42 and turned to
    // face east (rotation.y = PI/2 + 0.03, normal toward +x). The shot-30 camera
    // tracks east of the sign looking west along the road, so a south-facing
    // sign read edge-on; facing east it reads whole from that camera (verified
    // with proj_check_b5.py: sx 0.33..0.62 at f3345). At x -40 the walking
    // mother (walk lane z -5, ending 1 m east of the sign) covered the sign's
    // south end; at x -42 she stays clear of it. Font Poppins ExtraBold, like
    // the data and budget boards.
    const amanTex = signTex("amanSign", 768, 384, "#2E7A6B", "#FFFFFF", [{ t: "LINGKUNGAN AMAN", px: 80 }], "Poppins", 800);
    const aman = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: amanTex }));
    aman.position.set(-42, 1.2, -4.0); aman.rotation.y = Math.PI / 2 + 0.03; R.add(aman);

    // ---- houses (simple houses with tiled roofs, fronts face -z) ----
    const plankWall = lam("plankWall", () => ({ map: planksHD(), color: "#d8c8a8" }));
    const zincRoof = lam("zincRoof", () => ({ map: roofHD("#8f97a8", true), side: THREE.DoubleSide }));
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
        glass.position.set(wx, floorY + 1.25, wz - 0.01); glass.rotation.y = Math.PI; R.add(glass);
        const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.85), winShineM);
        shine.position.set(wx - 0.12, floorY + 1.25, wz - 0.02); shine.rotation.z = 0.45; shine.rotation.y = Math.PI; R.add(shine);
      }
      b.add(quad(V(x - 0.45, floorY + 0.15, wz), V(x + 0.45, floorY + 0.15, wz), V(x + 0.45, floorY + 1.9, wz), V(x - 0.45, floorY + 1.9, wz)), darkWin);
      b.add(boxGeo(V(x - 0.6, 0, z - hd - 0.7), V(x + 0.6, 0.35, z - hd)), plankWall);
      b.add(boxGeo(V(x - 0.6, 0.35, z - hd - 0.35), V(x + 0.6, 0.7, z - hd)), plankWall);
    };
    house(-50, 20, 7, 5);
    house(62, 20, 7, 5);
    house(-62, 30, 6, 4.5);

    // ---- laundry line near the west houses (sways in update) ----
    const clothCols = ["#E8E0D0", "#C85A7A", "#5A7A8A", "#E8B93A"];
    const laundryLine = (x0: number, x1: number, z: number) => {
      for (const px of [x0, x1]) b.add(boxGeo(V(px - 0.06, 0, z - 0.06), V(px + 0.06, 2.1, z + 0.06), 0), postM);
      const n = 3;
      for (let i = 0; i < n; i++) {
        const cx = x0 + ((x1 - x0) * (i + 0.5)) / n;
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshLambertMaterial({ color: clothCols[(i + Math.round(x0)) % 4], side: THREE.DoubleSide }));
        cloth.position.set(cx, 1.55, z);
        R.add(cloth); this.laundry.push(cloth); this.laundryBase.push(0);
      }
    };
    laundryLine(-46, -40, 14.5);

    // ---- street lamps at the yard edges (3.6 m, heads stay clear of the top label) ----
    const lampM = lam("lamp", () => ({ color: "#3A3A3A" }));
    const lampGlowM = new THREE.MeshBasicMaterial({ color: "#FFE8B0" });
    for (const lx of [-20, 20]) {
      const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 8), lampM);
      poleL.position.set(lx, 1.8, 8.5); R.add(poleL);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), lampM);
      arm.position.set(lx, 3.55, 8.0); R.add(arm);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), lampGlowM);
      lamp.position.set(lx, 3.45, 7.5); R.add(lamp);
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
      // verges only: south of the road (z -45..-9) or north of the buildings (z 21..45)
      const x = -65 + gr() * 150, z = gr() < 0.5 ? -45 + gr() * 36 : 21 + gr() * 24;
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_D; i++) {
      // dry tufts along the road's south edge (z -8.6..-8.2) or north of the buildings (z 21..24).
      // Kept short and dull so they read as dry grass, not traffic cones.
      const x = -60 + gr() * 130, z = gr() < 0.5 ? -8.6 + gr() * 0.4 : 21 + gr() * 3;
      this.grassDryBase.push({ x, z, ph: gr() * 6.28, s: 0.5 + gr() * 0.5 });
    }
    for (const m of [this.grassGreen, this.grassDry]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    // small foreground tufts for the yard shots (verge between road and yard, z -2.5..-0.5,
    // kept out of the gate lane x -6..4)
    const tuftGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
    tuftGeo.translate(0, 0.14, 0);
    const tuftM = new THREE.MeshLambertMaterial({ color: "#6AA84E" });
    const N_T = 300;
    this.tufts = new THREE.InstancedMesh(tuftGeo, tuftM, N_T);
    const tr2 = rng(SEED + 55);
    for (let i = 0; i < N_T; i++) {
      const side = tr2() < 0.5 ? -1 : 1;
      const x = side < 0 ? -20 + tr2() * 14 : 4 + tr2() * 16, z = -2.5 + tr2() * 2;
      this.tuftBase.push({ x, z, ph: tr2() * 6.28, s: 0.7 + tr2() * 0.8 });
    }
    this.tufts.castShadow = false; this.tufts.receiveShadow = true; this.tufts.frustumCulled = false; this.tufts.layers.set(NOINK); R.add(this.tufts);

    // 2026-12-02 fix round 2 (batch 4): birds removed. The dark chevron wings read
    // in stills as a floating black chevron in the sky (shot 18, shot 24), not as
    // birds, so the sky is kept clean instead.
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
    const showSun = phase === "golden"; // low warm sun only in the golden close; morning/midday sun is high, out of frame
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
    // ---- laundry sways, flag sways, kitchen steam rises (wind +x) ----
    for (let i = 0; i < this.laundry.length; i++) {
      this.laundry[i].rotation.x = 0.08 * Math.sin(t * 1.4 + i * 1.7);
      this.laundry[i].rotation.y = 0.05 * Math.sin(t * 1.1 + i);
    }
    for (let i = 0; i < this.awnings.length; i++) {
      this.awnings[i].rotation.z = 0.02 * Math.sin(t * 2.0 + i * 2.1);
    }
    if (this.banner) this.banner.rotation.z = 0.03 * Math.sin(t * 1.6);
    if (this.flag) this.flag.rotation.y = 0.15 * Math.sin(t * 2.4);
    for (let i = 0; i < this.steam.length; i++) {
      const ph = (t * 0.35 + this.steamBase[i]) % 1;
      const puff = this.steam[i];
      puff.position.set(34 + ph * 0.9, 6.3 + ph * 2.2, 12);
      puff.scale.setScalar(0.7 + ph * 1.1);
      (puff.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - ph);
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = phase === "golden" ? "#ffcf9e" : "#ffffff";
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
