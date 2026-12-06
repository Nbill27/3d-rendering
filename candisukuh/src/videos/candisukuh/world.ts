// The Candi Sukuh diorama as one three.js scene: the truncated 3-terrace
// pyramid at (0, 0, -4) (18/14/10 m TAPERED to 16.6/12.6/8.6 m, 2.6 m each
// + 0.6 m top platform, ~8.4 m total, FIX v2: the flat box tiers read as a
// wall, so each tier is now a frustum with 0.7 m inset per side), the
// sengkala gate at (0, 0, 5.5) with the kala monster relief, Gunung Lawu
// ridge at (0, 0, -120), pine forest all around, the clearing south
// (z 8..20) where the ground action happens. All from code
// (boxGeometry, cylinders, canvas-painted textures). NO GLB props anywhere.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
// Deterministic seeded layout (seed 20261206). Wind blows +x. Mist drifts in the
// mist-phase shots (fog + translucent planes, oscillation only, never drift).
// Dust hangs in the construction shots 4-7 and at the nobles' feet in shot 15.
// Shot-only props: stone block pile (shots 4-7), floor relief slabs (shots
// 10-11), giant lingga on the pyramid top (shot 12) and in the museum (shot
// 13), punden standing stones (shots 16-17), pine-edge trees + bushes
// (shot 3 only), tall temple (shot 6 only, FIX v2), Majapahit royal
// standard in the clearing (shots 5/14/15/20/21, FIX v2: leaning, then
// fallen). NO ash phase,
// NO Merapi, NO vines, NO scaffolding, NO gold plaque, NO felled trees,
// NO Buddha statues, NO stupas: this is Sukuh, not Borobudur. The pyramid
// is the only large structure (plus the FIX v2 tall temple, shot-gated,
// in the northern forest; the royal standard stands in the clearing).
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam, addVeg, VegKind } from "./build";
import { ctex, grassHD, cloudHD, stoneHD, rng } from "./paint";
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

/** one cartoon tree as its own group (base at local 0,0,0) */
const mkTree = (kind: VegKind, h: number, seed: number) => {
  const b = new Batch();
  addVeg(b, kind, 0, 0, 0, h, seed, 0);
  const g = new THREE.Group();
  b.build(g);
  return g;
};

/** the giant lingga as a dignified stone column (base at local 0,0,0):
 *  square yoni base (1.2 x 0.4 x 1.2) + 1.82 m column (r 0.32) + rounded cap.
 *  The group origin is the platform/plinth BASE: on the pyramid the group
 *  sits at (0, 7.8, -4) (top of terrace 3) and the yoni base starts at local
 *  y 0.6, i.e. on the top platform (y 8.4); in the museum the group sits at
 *  (0, 0.3, 8) and the yoni base starts at local y 0.6, i.e. on the plinth
 *  top (y 0.9). The four-testis detail is NOT modelled, ever (rule bc). */
const mkLingga = () => {
  const g = new THREE.Group();
  const stoneM = lam("linggaStone", () => ({ map: stoneHD("stoneLingga"), color: "#8A7A68" }));
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 1.2), stoneM);
  base.position.y = 0.8; base.castShadow = true; g.add(base);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 1.82, 14), stoneM);
  col.position.y = 1.91; col.castShadow = true; g.add(col);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), stoneM);
  cap.scale.set(1, 0.55, 1); cap.position.y = 2.82; cap.castShadow = true; g.add(cap);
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
  // ---- the pyramid: 3 terraces + top platform (fixed, all shots) ----
  // ---- shot-only props: stone blocks (shots 4-7), floor relief slabs
  //   (shots 10-11), giant lingga on the pyramid top (shot 12), museum room
  //   + lingga on its plinth (shot 13), punden (shots 16-17), forest-edge
  //   pines + bushes (shot 3 only) ----
  private blocks: THREE.Group;
  private slabs: THREE.Group;
  private linggaTop: THREE.Group;
  private museum: THREE.Group;
  private punden: THREE.Group;
  private forestEdge: THREE.Group;
  // FIX v2 landmarks (shot-gated in update()): the tall temple (shot 6
  // only), the royal standard (leaning S5/S14, fallen S15/S20/S21).
  // The relief panels live in the pyramid Batch (always
  // visible, they are part of the pyramid face).
  private tallTemple: THREE.Group;
  private royalStandard: THREE.Group;
  // TEMPORARY diagnostic handles (2026-12-06, wireframe-rectangles hunt):
  // the pyramid Batch meshes + the Lawu hills, so the elimination render can
  // hide one scene part at a time. Remove after the rectangles are identified.
  private pyramidMeshes: THREE.Mesh[] = [];
  private lawuHills: THREE.Mesh[] = [];
  private lawuMat: THREE.MeshBasicMaterial;
  // ---- mist planes, dust particles ----
  private mistPlanes: THREE.Mesh[] = [];
  private mistBase: { x: number; y: number; z: number; ph: number }[] = [];
  private dust: THREE.InstancedMesh;
  private dustBase: { x: number; y: number; z: number; ph: number }[] = [];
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
    const discTex = () => ctex("sunDiscSukuh", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const haloTex = () => ctex("sunHaloSukuh", 256, 256, (g) => {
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
    };
    for (let i = 0; i < 24; i++) {
      const ring = i % 2, a = (i / 24) * Math.PI * 2 + 0.3 + ring * 0.13, d = ring === 0 ? 350 + (i % 4) * 25 : 500 + (i % 4) * 40;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 170 + (i % 4) * 40;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); this.cloudBase.push({ x: m.position.x, y: m.position.y, z: m.position.z, w }); R.add(m);
    }

    // ---- ground: dark mountain slope everywhere + a worn dirt clearing south of the pyramid ----
    const b = new Batch();
    M.grass = lam("grassSukuh", () => ({ map: grassHD(), color: "#5A4A3A" }));
    const grassM = M.grass as THREE.MeshLambertMaterial;
    const gtex = grassM.map as THREE.Texture;
    gtex.repeat.set(100, 100); gtex.anisotropy = 16;
    b.add(quadUp(-350, 350, -350, 350, 1, 1), grassM);
    // the clearing: dark grey-brown mountain slope #5A4A3A with speckles + moss
    // flecks, x -14..14, z 8..20, y 0.02. NOT orange sand (Ratu Shima) and NOT
    // damp jungle floor (Borobudur): Sukuh stands on a Lawu slope.
    const dirtTex = ctex("dirtSukuh", 512, 512, (g, r) => {
      g.fillStyle = "#5A4A3A"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = ["#4A3A2E", "#6A5A48", "#3A2E24", "#4A5A2A", "#5A4A34"][Math.floor(r() * 5)];
        g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
      }
    });
    dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.repeat.set(4, 2);
    const dirtM = new THREE.MeshLambertMaterial({ map: dirtTex });
    b.add(quadUp(-14, 14, 8, 20, 1, 1, 0.02), dirtM);
    b.build(R);

    // ---- THE PYRAMID: 3 TAPERED terraces + top platform, centred (0, -4) ----
    // FIX v2 (wowo 2026-12-06: the flat box tiers shot frontal read as a WALL,
    // not a pyramid): each terrace is now a FRUSTUM, tapered inward 0.7 m
    // per side over its 2.6 m height (slope ~15 deg), so the silhouette from
    // the front is a stepped pyramid (each tier's top 1.4 m narrower than its
    // bottom) and the side faces read from the three-quarter wides.
    // T1 18 -> 16.6 m (x -9..9 -> -8.3..8.3, z -13..5 -> -12.3..4.3,
    // y 0..2.6), T2 14 -> 12.6 m (x -7..7 -> -6.3..6.3, z -11..3 -> -10.3..2.3,
    // y 2.6..5.2), T3 10 -> 8.6 m (x -5..5 -> -4.3..4.3, z -9..1 -> -8.3..0.3,
    // y 5.2..7.8), top platform 8 m STRAIGHT box (x -4..4, z -8..0,
    // y 7.8..8.4) so the punden + lingga on its unchanged top do not move.
    // Rough stone #8A7A68 + moss #4A5A2A. The stone texture MUST read in
    // stills: moss patches + small stones protruding from the south faces,
    // not a flat grey wall.
    const stoneM = lam("pyramidStone", () => ({ map: stoneHD("stoneSukuh"), color: "#8A7A68" }));
    const stairM = lam("stairStone", () => ({ map: stoneHD("stoneStairSukuh"), color: "#7A6A58" }));
    const mossM = lam("mossSukuh", () => ({ color: "#4A5A2A" }));
    const tb = new Batch();
    const INSET = 0.7; // taper per side per terrace (slope atan(0.7/2.6) ~ 15 deg)
    const TERR: [number, number, number][] = [
      [18, 0, 2.6], [14, 2.6, 5.2], [10, 5.2, 7.8],
    ];
    // one tapered tier (square frustum, centre (0, cz), bottom side s at y0,
    // top side s - 2*INSET at y1): 4 sloped side quads + the top face. The
    // winding gives outward normals (south/north/west/east + up, rule bn).
    const frustum = (s: number, y0: number, y1: number, cz: number) => {
      const hb = s / 2, ht = hb - INSET;
      tb.add(quad(V(-hb, y0, cz + hb), V(hb, y0, cz + hb), V(ht, y1, cz + ht), V(-ht, y1, cz + ht)), stoneM);
      tb.add(quad(V(hb, y0, cz - hb), V(-hb, y0, cz - hb), V(-ht, y1, cz - ht), V(ht, y1, cz - ht)), stoneM);
      tb.add(quad(V(-hb, y0, cz - hb), V(-hb, y0, cz + hb), V(-ht, y1, cz + ht), V(-ht, y1, cz - ht)), stoneM);
      tb.add(quad(V(hb, y0, cz + hb), V(hb, y0, cz - hb), V(ht, y1, cz - ht), V(ht, y1, cz + ht)), stoneM);
      tb.add(quad(V(-ht, y1, cz + ht), V(ht, y1, cz + ht), V(ht, y1, cz - ht), V(-ht, y1, cz - ht)), stoneM);
    };
    for (const [s, y0, y1] of TERR) frustum(s, y0, y1, -4);
    tb.add(boxGeo(V(-4, 7.8, -8), V(4, 8.4, 0), 0), stoneM);
    // centre stairs on the front (south) face, x -0.85..0.85, steep like the
    // real Sukuh stairs. Four flights, one per terrace face, hugging the
    // SLOPED faces (FIX v2: the old flights landed on the flat-face z
    // values and would float in front of the tapered faces):
    // F1 (y 0, z 6.0) -> (y 2.6, z 4.2), F2 (2.6, 4.2) -> (5.2, 2.2),
    // F3 (5.2, 2.2) -> (7.8, 0.2), F4 (7.8, 0.2) -> (8.4, 0.0).
    // F1 passes between the gate pillars (x +-1.2) and under its lintel
    // (bottom y 2.2): at the lintel the stair top is y ~0.7, clear of it.
    const flights: [number, number, number, number, number][] = [
      [0, 6.0, 2.6, 4.2, 10], [2.6, 4.2, 5.2, 2.2, 10], [5.2, 2.2, 7.8, 0.2, 10], [7.8, 0.2, 8.4, 0.0, 3],
    ];
    for (const [y0, z0, y1, z1, n] of flights) {
      const rise = (y1 - y0) / n, run = (z0 - z1) / n;
      for (let j = 0; j < n; j++) {
        const sy0 = y0 + j * rise, zf = z0 - j * run;
        tb.add(boxGeo(V(-0.85, sy0, zf - 0.3), V(0.85, sy0 + rise + 0.02, zf), 0), stairM);
      }
    }
    // moss patches on the south faces + treads, and rough stones protruding
    // from the south faces (seeded, deterministic).
    // FIX v2: the terraces are tapered, so the south face at height y is at
    // z = faceZ[i] - INSET * (y - y0) / (y1 - y0). Face moss + protruding
    // stones are TILTED to lie ON the sloped face (rotation.x =
    // -atan(INSET / 2.6), rule bn): an axis-aligned box on a sloped face
    // floats at one edge and sinks at the other, and from a low camera the
    // floating edge reads as a bar (the fix4 rectangles lesson, rule bj).
    // Each tilted prop is built centred at the origin, then placed with a
    // composed matrix (rotation + translation). The platform (i 3) is a
    // straight box, so its face moss stays axis-aligned at z 0.
    const mr = rng(SEED + 41);
    const faceZ = [5, 3, 1, 0], faceY: [number, number][] = [[0, 2.6], [2.6, 5.2], [5.2, 7.8], [7.8, 8.4]];
    const faceW = [18, 14, 10, 8];
    const SLOPE = Math.atan(INSET / 2.6);
    const faceZat = (i: number, y: number) => faceZ[i] - INSET * (y - faceY[i][0]) / (faceY[i][1] - faceY[i][0]);
    const tiltM = (mx: number, my: number, zc: number) =>
      new THREE.Matrix4().makeRotationX(-SLOPE).setPosition(mx, my, zc);
    for (let i = 0; i < 4; i++) {
      const [y0, y1] = faceY[i], fz = faceZ[i];
      for (let k = 0; k < 12; k++) {
        const mxRaw = -faceW[i] / 2 + 1 + mr() * (faceW[i] - 2);
        const my = y0 + 0.2 + mr() * (y1 - y0 - 0.4);
        const mw = 0.4 + mr() * 0.7, mh = 0.2 + mr() * 0.35;
        // the tapered face is narrower at the patch's top edge: clamp the
        // patch inside the face width there, or it overhangs the side edge.
        const topHalf = i < 3 ? faceW[i] / 2 - INSET * (my + mh / 2 - y0) / (y1 - y0) : faceW[i] / 2;
        const mx = Math.max(-topHalf + mw / 2 + 0.05, Math.min(topHalf - mw / 2 - 0.05, mxRaw));
        if (i < 3) {
          tb.add(boxGeo(V(-mw / 2, -mh / 2, -0.02), V(mw / 2, mh / 2, 0.02), 0), mossM, tiltM(mx, my, faceZat(i, my) + 0.03));
        } else {
          tb.add(boxGeo(V(mx - mw / 2, my - mh / 2, fz + 0.01), V(mx + mw / 2, my + mh / 2, fz + 0.05), 0), mossM);
        }
      }
      for (let k = 0; k < 9; k++) {
        const pxRaw = -faceW[i] / 2 + 1 + mr() * (faceW[i] - 2);
        const py = y0 + 0.3 + mr() * (y1 - y0 - 0.6);
        const ps = 0.25 + mr() * 0.25;
        const protrude = 0.06 + mr() * 0.09;
        // same taper clamp as the moss: keep the stone on the face.
        const faceHalf = i < 3 ? faceW[i] / 2 - INSET * (py - y0) / (y1 - y0) : faceW[i] / 2;
        const px = Math.max(-faceHalf + ps / 2 + 0.05, Math.min(faceHalf - ps / 2 - 0.05, pxRaw));
        if (i < 3) {
          tb.add(boxGeo(V(-ps / 2, -ps / 2, 0), V(ps / 2, ps / 2, protrude), 0), stairM, tiltM(px, py, faceZat(i, py) + protrude / 2 - 0.01));
        } else {
          tb.add(boxGeo(V(px - ps / 2, py - ps / 2, fz), V(px + ps / 2, py + ps / 2, fz + protrude), 0), stairM);
        }
      }
      // moss on the exposed tread south of the next terrace face.
      // FIX fix-round-4: tz used to run past the tread's south edge
      // (faceZ[i]), so the slabs FLOATED in the air in front of the
      // terrace face; from the low S12/S16/S17/S19/S20/S21 cameras the
      // two T3 slabs (tz 1.33, y 7.81) projected as wide olive bars
      // across the sky (11 moss triangles, proven by a re-probe with
      // the exact branch camera + pixel measurement of the fix3 still).
      // Clamp tz and depth so every patch stays on its tread (same
      // mr() call order, so the rest of the layout is unchanged).
      // FIX v2 (rule bo): the tread is now the tapered tier's top ring:
      // south edge faceZ[i] - INSET, north edge faceZ[i+1] (the next
      // tier's bottom). T1/T2 treads are 1.3 m deep, T3 only 0.3 m, so
      // T3 takes a shallow patch. The fix4 clamp is re-derived per tier
      // from its own tread depth.
      if (i < 3) {
        const treadS = faceZ[i] - INSET, treadN = faceZ[i + 1], treadD = treadS - treadN;
        const tz = Math.min(treadN + 0.05 + mr() * Math.max(0, treadD - 0.55), treadS - 0.05);
        for (let k = 0; k < 5; k++) {
          const mx = -faceW[i] / 2 + 1 + mr() * (faceW[i] - 2);
          const mw = 0.5 + mr() * 0.8;
          const d = Math.min(0.4 + mr() * 0.5, treadS - tz - 0.02);
          tb.add(boxGeo(V(mx - mw / 2, y1 + 0.01, tz), V(mx + mw / 2, y1 + 0.05, tz + d), 0), mossM);
        }
      }
    }
    this.pyramidMeshes = tb.build(R);

    // ---- CARVED RELIEF PANELS on the terrace-1 south face (FIX v2, SEG02) ----
    // Two panels (2.4 x 1.6 m) at x +-3.5, y 0.6..2.2, tilted to the T1 face
    // slope, with GEOMETRIC lingga-yoni motifs (circle + dot, triangle,
    // carved lines) in a dark carve colour. TASTEFUL, never explicit
    // (rule bc). A fixed landmark on the pyramid face: the reliefs are
    // visible in the S2 wide when the VO says "isinya gambar vulgar"
    // (v1 showed only the bare wall until S11). The panels are clear of the
    // gate pillars (x +-1.2) and the stairs (x +-0.85), and out of frame in
    // the builders' medium shots (x +-3.5 is past the portrait half-fov at
    // 6-8 m), so they read only in the wides, where they belong.
    {
      const panelM = lam("reliefPanel", () => ({ map: stoneHD("stonePanelSukuh"), color: "#7A6A58" }));
      const carveM = lam("reliefCarve", () => ({ color: "#3A2E24" }));
      const mkPanel = (px: number) => {
        const g = new THREE.Group();
        const slab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.06), panelM);
        slab.castShadow = true; g.add(slab);
        // raised border frame
        for (const [w, h, bx, by] of [[2.4, 0.1, 0, 0.75], [2.4, 0.1, 0, -0.75], [0.1, 1.4, -1.15, 0], [0.1, 1.4, 1.15, 0]] as const) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), carveM);
          bar.position.set(bx, by, 0.04); g.add(bar);
        }
        // circle + dot (left), triangle (right), carved lines (bottom)
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 20), carveM);
        disc.rotation.x = Math.PI / 2; disc.position.set(-0.55, 0.15, 0.045); g.add(disc);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), carveM);
        dot.scale.set(1, 1, 0.5); dot.position.set(-0.55, 0.15, 0.06); g.add(dot);
        const triM = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 3), carveM);
        triM.rotation.x = Math.PI / 2; triM.position.set(0.55, 0.15, 0.045); g.add(triM);
        for (const ly of [-0.45, -0.58, -0.71]) {
          const line = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.03), carveM);
          line.position.set(0, ly, 0.045); g.add(line);
        }
        g.position.set(px, 1.4, faceZat(0, 1.4) + 0.03);
        g.rotation.x = -SLOPE;
        return g;
      };
      R.add(mkPanel(-3.5), mkPanel(3.5));
    }

    // ---- TALL TEMPLE (FIX v2, SEG04 "candi lain menjulang megah") ----
    // A Prambanan-like pointed tower at (-9, 0, -24), ~28 m tall, lighter
    // stone #9A8A78: base platform + 3 narrowing tiers + a pointed spire.
    // Shot 6 ONLY (update() toggles): the contrast the VO builds on needs a
    // tall temple in the frame; v1 showed only the squat Sukuh wall, so the
    // contrast had no image. It stands in the northern pine forest (the
    // nearest pine is 7 m away, off the S6 sightline, verified by probe).
    {
      const tM = lam("templeStone", () => ({ map: stoneHD("stoneTempleSukuh"), color: "#9A8A78" }));
      const tDark = lam("templeDark", () => ({ color: "#5A4A3A" }));
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 10), tM);
      base.position.y = 0.6; base.castShadow = true; g.add(base);
      const tiers: [number, number, number][] = [[8, 1.2, 6], [6, 7.2, 6], [4.5, 13.2, 6]];
      for (const [w, y0, h] of tiers) {
        const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), tM);
        tier.position.y = y0 + h / 2; tier.castShadow = true; g.add(tier);
      }
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 4), tM);
      spire.position.y = 19.2 + 4.5; spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 0.12), tDark);
      door.position.set(0, 2.8, 4.06); g.add(door);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), tDark);
      finial.position.y = 28.4; g.add(finial);
      g.position.set(-9, 0, -24);
      this.tallTemple = g;
      R.add(g);
    }

    // ---- ROYAL STANDARD (FIX v2, SEG03 + SEG08 + SEG11) ----
    // A Majapahit royal standard in the CLEARING (foreground, so it is
    // never occluded by the pyramid): a tall pole + a golden sun disc
    // (Surya Majapahit, the kingdom's emblem) + a red banner. It is the
    // visible "Majapahit" in S5/S14/S15/S20/S21, with its state telling
    // the decline: LEANING in S5 (10 deg) and S14 (18 deg, the kingdom
    // counting its days), FALLEN flat on the ground in S15 (cast down by
    // the Kediri opposition) and S20/S21 (dead; the pyramid endures).
    // NOTE (geometry, verified by ray trace 2026-12-06): a distant palace
    // at (8, 0, -40) does NOT work here. From the low north-looking
    // cameras (y ~2 m, z 15-22 m) the 8.4 m pyramid subtends a larger
    // angle than an 18 m palace 55-60 m away, so the palace is FULLY
    // hidden behind the pyramid (its top would need to be above ~20-25 m
    // to clear). A foreground prop is the only robust Majapahit visual.
    // The standard falls NORTH (rotation.x = -PI/2): pole + disc + banner
    // lie flat on the ground, face-up, no clipping (group y 0.06).
    {
      const g = new THREE.Group();
      const woodM = lam("standardWood", () => ({ color: "#4A3428" }));
      const goldM = lam("standardGold", () => ({ color: "#D8A838" }));
      const redM = lam("standardRed", () => ({ color: "#8A2A2A" }));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.0, 8), woodM);
      pole.position.y = 2.0; pole.castShadow = true; g.add(pole);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 24), goldM);
      disc.rotation.x = Math.PI / 2; disc.position.set(0, 3.6, 0); disc.castShadow = true; g.add(disc);
      // 8 sun rays around the disc, in the disc's plane (facing south)
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.04), goldM);
        ray.position.set(Math.cos(a) * 0.62, 3.6 + Math.sin(a) * 0.62, 0);
        ray.rotation.z = a; g.add(ray);
      }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), woodM);
      bar.position.set(0, 3.1, 0); g.add(bar);
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.02), redM);
      banner.position.set(0, 2.55, 0); banner.castShadow = true; g.add(banner);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), goldM);
      finial.position.y = 4.05; g.add(finial);
      this.royalStandard = g;
      R.add(g);
    }

    // ---- THE SENGKALA GATE (gapura) at (0, 0, 5.5): two pillars + lintel
    // with the kala monster relief. The kala MUST read as a monster (rule
    // bb): round face r 0.8 m + open mouth + the small devoured figure +
    // eyes + fangs. Gate z 5.3..5.7 (0.4 thick); the centre stairs pass
    // between the pillars and under the lintel. ----
    {
      const gate = new THREE.Group();
      const gateM = lam("gateStone", () => ({ map: stoneHD("stoneGateSukuh"), color: "#7A6A58" }));
      const darkM = lam("kalaDark", () => ({ color: "#3A2E24" }));
      const fangM = lam("kalaFang", () => ({ color: "#E8DCC8" }));
      for (const sx of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 0.4), gateM);
        pillar.position.set(sx * 1.2, 1.1, 5.5); pillar.castShadow = true; gate.add(pillar);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.5), gateM);
        cap.position.set(sx * 1.2, 2.29, 5.5); cap.castShadow = true; gate.add(cap);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 0.4), gateM);
      lintel.position.set(0, 2.8, 5.5); lintel.castShadow = true; gate.add(lintel);
      // kala face: a round disc on the lintel front, r 0.8, centre y 2.8.
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 24), gateM);
      face.rotation.x = Math.PI / 2; face.position.set(0, 2.8, 5.74); face.castShadow = true; gate.add(face);
      // bulging eyes
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), darkM);
        eye.scale.set(1, 1, 0.5); eye.position.set(sx * 0.32, 3.08, 5.8); gate.add(eye);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.06), darkM);
        brow.position.set(sx * 0.32, 3.28, 5.8); brow.rotation.z = sx * -0.25; gate.add(brow);
      }
      // flared nose
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.08), darkM);
      nose.position.set(0, 2.88, 5.8); gate.add(nose);
      // open mouth: a dark recessed box + the small devoured figure inside it
      const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.06), darkM);
      mouth.position.set(0, 2.5, 5.8); gate.add(mouth);
      // the devoured figure: tiny body + head, pale stone, held in the mouth
      const figM = lam("kalaFigure", () => ({ color: "#C8B898" }));
      const figBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.06), figM);
      figBody.position.set(0, 2.48, 5.84); figBody.rotation.z = 0.3; gate.add(figBody);
      const figHead = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), figM);
      figHead.position.set(0.05, 2.63, 5.84); gate.add(figHead);
      // fangs at the mouth corners
      for (const sx of [-1, 1]) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), fangM);
        fang.position.set(sx * 0.3, 2.62, 5.82); fang.rotation.x = Math.PI; gate.add(fang);
      }
      R.add(gate);
    }

    // ---- GUNUNG LAWU ridge at (0, 0, -120): ~200 m wide, ~48 m tall at the
    // peak, dark blue-green. Unlit flat silhouettes (fog off) so the ridge
    // reads in the mist phase too; update() tints it per light phase.
    // The peak is 48 m (not 45) so it clears the pyramid top edge in the
    // S3 Lawu-context shot from the pulled-back camera (verified by
    // proj_candisukuh.py); from the closer on-axis wides the pyramid still
    // hides the ridge, which is correct geometry, not a defect. ----
    this.lawuMat = new THREE.MeshBasicMaterial({ color: "#2E4A3E", fog: false });
    for (const [lx, lz, sx, sy, sz] of [[0, -120, 110, 50, 30], [-95, -125, 85, 42, 26], [95, -125, 85, 44, 26]] as const) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), this.lawuMat);
      hill.scale.set(sx, sy, sz);
      hill.position.set(lx, -2, lz);
      this.lawuHills.push(hill);
      R.add(hill);
    }

    // ---- pine forest (cemara, cone/tall, dark green #2A4A2A): bands north
    // + sides, never in the clearing (x -14..14, z -18..22), never in the
    // temple footprint. A distant pine ring on the horizon south + sides. ----
    const clearTree = (x: number, z: number) => (x > -14 && x < 14 && z > -18 && z < 22);
    {
      const tr = rng(SEED);
      const spots: [number, number, number][] = [];
      for (let i = 0; i < 24; i++) spots.push([-70 + tr() * 140, -45 + tr() * 25, 8 + tr() * 6]); // north band, behind the pyramid
      for (let i = 0; i < 10; i++) spots.push([-70 + tr() * 50, -18 + tr() * 48, 8 + tr() * 6]); // west side
      for (let i = 0; i < 10; i++) spots.push([20 + tr() * 50, -18 + tr() * 48, 8 + tr() * 6]); // east side
      for (const [tx, tz, h] of spots) {
        if (clearTree(tx, tz)) continue;
        const t = mkTree("cone", h, SEED + 7000 + Math.floor(tx * 10 + tz));
        t.position.set(tx, 0, tz); t.rotation.y = tr() * 6.28;
        R.add(t);
      }
      const farR = rng(SEED + 5);
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2 + farR() * 0.1, d = 140 + farR() * 50;
        const fx = Math.cos(a) * d, fz = Math.sin(a) * d;
        if (fz < -60) continue; // north is Lawu, not trees
        const t = mkTree("cone", 12 + farR() * 8, SEED + 200 + i);
        t.position.set(fx, 0, fz);
        R.add(t);
      }
      // bushes on the verges, clear of the clearing
      const br = rng(SEED + 31);
      for (let i = 0; i < 20; i++) {
        const x = -65 + br() * 130;
        const z = br() < 0.5 ? -16 + br() * 12 : 24 + br() * 18;
        const bh = 0.9 + br() * 0.8;
        if (clearTree(x, z)) continue;
        const bush = mkTree("bush", bh, SEED + 500 + i);
        bush.position.set(x, 0, z);
        R.add(bush);
      }
    }

    // ---- forest-edge pines + bushes for shot 3 ONLY ----
    // The central clearing is pine-free by design, so the Lawu-context shot
    // needs its own foreground pines: 2 tall pines at (+-3.6, 0, 12) + 2
    // bushes at (+-2.8, 0, 14), framing the pulled-back S3 camera. They sit
    // in the middle of the clearing, so they MUST stay hidden in every other
    // shot: update() toggles.
    // FIX fix-round-2: the mkTree("cone") pines read as giant green sphere
    // stacks ("broccoli") even at h 5.5 (bottom lobe r 1.43 m = 35% of frame
    // width at 13.5 m), and their Batch-built meshes cast shadows, so the
    // right pine threw a big black ellipse on the ground that read as a hole.
    // These pines are now proper narrow pines: a visible trunk + 3 stacked
    // cones (max width 1.4 m, height 4.35 m, ~17% of frame width), and the
    // whole group casts NO shadow.
    const mkPine = () => {
      const g = new THREE.Group();
      const trunkM = lam("pineTrunk", () => ({ color: "#4A3428" }));
      const leafM = lam("pineLeaf", () => ({ color: "#2A4A2A" }));
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.0, 8), trunkM);
      trunk.position.y = 0.5; g.add(trunk);
      const tiers: [number, number, number][] = [
        [0.7, 1.7, 1.6], [0.5, 1.4, 2.8], [0.32, 1.1, 3.8],
      ];
      for (const [r, ch, cy] of tiers) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, ch, 10), leafM);
        cone.position.y = cy; g.add(cone);
      }
      return g;
    };
    {
      const fe = new THREE.Group();
      for (const sx of [-1, 1]) {
        const t = mkPine();
        t.position.set(sx * 3.6, 0, 12); t.rotation.y = sx * 0.7;
        fe.add(t);
        const bush = mkTree("bush", 0.9, SEED + 2200 + (sx > 0 ? 1 : 0));
        bush.position.set(sx * 2.8, 0, 14);
        fe.add(bush);
      }
      fe.traverse((m) => {
        const mesh = m as THREE.Mesh;
        if (mesh.isMesh) { mesh.castShadow = false; mesh.receiveShadow = true; }
      });
      fe.visible = false;
      R.add(fe); this.forestEdge = fe;
    }

    // ---- stone block pile (shots 4-7 only): rough blocks stacked by the
    // pyramid wall at (-0.8, 0, 8.6), in frame in the S5/S6 wides, out of
    // the S4/S7 close-ups. The group is offset +0.2 in x so the left edge
    // stays in frame in the S6 wide (verified by proj_candisukuh.py). ----
    {
      const blocks = new THREE.Group();
      const blockM = lam("blockStoneSukuh", () => ({ map: stoneHD("stoneBlockSukuh"), color: "#7A7068" }));
      const pile: [number, number, number, number][] = [
        [-1.5, 0.3, 8.6, 0.2], [-0.85, 0.3, 8.7, -0.15], [-1.2, 0.3, 8.35, 0.4],
        [-1.15, 0.9, 8.6, 0.1], [-0.7, 0.9, 8.5, 0.5],
        [-0.95, 1.5, 8.6, -0.3],
      ];
      for (const [bx, by, bz, ry] of pile) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), blockM);
        bl.position.set(bx, by, bz);
        bl.rotation.y = ry; bl.castShadow = true;
        blocks.add(bl);
      }
      blocks.position.x = 0.2;
      blocks.visible = false;
      R.add(blocks); this.blocks = blocks;
    }

    // ---- floor relief slabs (shots 10-11 only): 4 slabs, 1.2 x 0.8 m,
    // lying flat on the ground at terrace 1 (z 6.5), with GEOMETRIC
    // lingga-yoni motifs (circle + triangle + carved lines, TASTEFUL, never
    // explicit). Slab tops at y 0.08, motifs raised 0.04-0.05 so they read
    // from the low S11 camera. ----
    {
      const slabs = new THREE.Group();
      const slabM = lam("slabStone", () => ({ map: stoneHD("stoneSlabSukuh"), color: "#9A8A78" }));
      const carveM = lam("slabCarve", () => ({ color: "#5A4A38" }));
      const slabX = [-1.8, -0.6, 0.6, 1.8];
      for (let i = 0; i < 4; i++) {
        const sx = slabX[i];
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.8), slabM);
        slab.position.set(sx, 0.04, 6.5); slab.receiveShadow = true; slabs.add(slab);
        // circle (ring) motif, left half of the slab
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20), carveM);
        ring.rotation.x = -Math.PI / 2; ring.position.set(sx - 0.28, 0.1, 6.5); slabs.add(ring);
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), carveM);
        dot.position.set(sx - 0.28, 0.1, 6.5); slabs.add(dot);
        // triangle motif, right half of the slab
        const tri = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.05, 3), carveM);
        tri.position.set(sx + 0.28, 0.1, 6.5); tri.rotation.y = Math.PI / 6; slabs.add(tri);
        // carved lines under both motifs
        for (const lz of [-0.28, 0.28]) {
          const line = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.05), carveM);
          line.position.set(sx, 0.09, 6.5 + lz); slabs.add(line);
        }
      }
      slabs.visible = false;
      R.add(slabs); this.slabs = slabs;
    }

    // ---- the giant lingga on the pyramid top (shot 12 only) ----
    // Group at (0, 7.8, -1), at the platform FRONT edge: the yoni base sits
    // on the top platform (y 8.4), the 1.82 m column rises to y ~10.6, cap
    // to ~10.8. At the platform centre (z -4) the column hides behind the
    // platform front edge from the low S12 camera (verified by
    // proj_candisukuh.py), so the lingga stands at the front edge where the
    // column + cap read against the sky; the yoni base stays hidden behind
    // the edge, which reads as the lingga rising from the platform.
    {
      const lg = mkLingga();
      lg.position.set(0, 7.8, -1);
      lg.visible = false;
      R.add(lg); this.linggaTop = lg;
    }

    // ---- the museum room (shot 13 ONLY): x -4..4, z 6..14, 4 m tall.
    // Back wall z 6 (dark grey #3A3A3A) + ceiling y 4 hide the pyramid from
    // the S13 camera (rule ba: the ray to the pyramid apex passes over a
    // 4 m wall alone, so the ceiling closes the sightline). Wood floor
    // #6A4A2A, white plinth, the lingga on it, a small brass plaque, a rope
    // barrier (2 posts + red rope). ----
    {
      const mu = new THREE.Group();
      const wallM = lam("museumWall", () => ({ color: "#3A3A3A" }));
      const floorM = lam("museumFloor", () => ({ color: "#6A4A2A" }));
      const plinthM = lam("museumPlinth", () => ({ color: "#E8E4DC" }));
      const brassM = new THREE.MeshBasicMaterial({ color: "#D9A441" });
      const ropeM = lam("museumRope", () => ({ color: "#A83232" }));
      const postM = lam("museumPost", () => ({ color: "#2A2A2A" }));
      // floor
      const floor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.04, 8), floorM);
      floor.position.set(0, 0.02, 10); floor.receiveShadow = true; mu.add(floor);
      // back wall (z 6) + side walls + ceiling
      const back = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 0.2), wallM);
      back.position.set(0, 2, 6); back.receiveShadow = true; mu.add(back);
      for (const sx of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 8), wallM);
        side.position.set(sx * 4, 2, 10); mu.add(side);
      }
      const ceil = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 8), wallM);
      ceil.position.set(0, 4, 10); mu.add(ceil);
      // white plinth + the lingga on it
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), plinthM);
      plinth.position.set(0, 0.45, 8); plinth.castShadow = true; plinth.receiveShadow = true; mu.add(plinth);
      const lg = mkLingga();
      lg.position.set(0, 0.3, 8);
      mu.add(lg);
      // small brass plaque on a low stand, front-right of the plinth
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.03), brassM);
      plaque.position.set(0.9, 0.55, 8.75); plaque.rotation.x = -0.35; mu.add(plaque);
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.06), postM);
      stand.position.set(0.9, 0.28, 8.78); mu.add(stand);
      // rope barrier: 2 posts + red rope, in front of the plinth (z 9.5).
      // Posts at +-1.0 so both stay in frame in the S13 close-up (verified
      // by proj_candisukuh.py); the rope spans the posts (2.0 m).
      for (const sx of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8), postM);
        post.position.set(sx * 1.0, 0.45, 9.5); post.castShadow = true; mu.add(post);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), brassM);
        ball.position.set(sx * 1.0, 0.93, 9.5); mu.add(ball);
      }
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 6), ropeM);
      rope.rotation.z = Math.PI / 2; rope.position.set(0, 0.82, 9.5); mu.add(rope);
      mu.visible = false;
      R.add(mu); this.museum = mu;
    }

    // ---- punden (shots 16-17 ONLY): 3 standing stones + small stone
    // altar + flower offerings on the top terrace (platform top y 8.4).
    // The stones + altar stand at the platform FRONT edge (stones z -1.8 /
    // -2.3, altar z -0.8): at the platform centre they hide behind the
    // platform front edge from the low S16/S17 cameras (verified by
    // proj_candisukuh.py). The altar is 0.7 m tall so its top + flowers
    // clear the edge; the stone bases stay hidden behind the edge, which
    // reads as the stones rising from the platform. ----
    {
      const pu = new THREE.Group();
      const stoneM2 = lam("pundenStone", () => ({ map: stoneHD("stonePundenSukuh"), color: "#8A7A68" }));
      const flowerM = lam("pundenFlower", () => ({ color: "#E8A83A" }));
      const flowerM2 = lam("pundenFlower2", () => ({ color: "#E8E4DC" }));
      const stones: [number, number, number, number][] = [
        [-1.2, 1.3, -1.8, 0.1], [0, 1.6, -2.3, -0.08], [1.2, 1.2, -1.8, 0.15],
      ];
      for (const [sx, sh, sz, ry] of stones) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.45, sh, 0.4), stoneM2);
        st.position.set(sx, 8.4 + sh / 2, sz); st.rotation.y = ry; st.castShadow = true;
        pu.add(st);
      }
      const altar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.7), stoneM2);
      altar.position.set(0, 8.75, -0.8); altar.castShadow = true; pu.add(altar);
      const altarTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.8), stoneM2);
      altarTop.position.set(0, 9.14, -0.8); pu.add(altarTop);
      // flower offerings: small bright clusters on the altar top (all of
      // them: flowers at the stone bases would hide behind the platform edge)
      const fr = rng(SEED + 77);
      for (let i = 0; i < 8; i++) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), i % 2 === 0 ? flowerM : flowerM2);
        fl.position.set(-0.3 + fr() * 0.6, 9.22, -1.0 + fr() * 0.4);
        pu.add(fl);
      }
      for (const [fx, fz] of [[-0.4, -0.8], [0.4, -0.8], [0, -0.5]] as const) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), flowerM);
        fl.position.set(fx, 9.22, fz); pu.add(fl);
      }
      pu.visible = false;
      R.add(pu); this.punden = pu;
    }

    // ---- mist planes: translucent white planes in open air SOUTH of the
    // pyramid (z 11-13, y 1.5-2.5, rule an), visible only in mist-phase
    // shots (S1, S22). Only 3 planes at low opacity (rule ar): stacked
    // planes compound opacity, and mist must soften, never whiten.
    // Oscillation only, never cumulative drift (rule an). ----
    const mistM = new THREE.MeshBasicMaterial({ color: "#E8ECE4", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
    const mistSpots: [number, number, number][] = [[0, 1.5, 12], [-6, 2.5, 11], [6, 2.0, 13]];
    for (let i = 0; i < mistSpots.length; i++) {
      const [mx, my, mz] = mistSpots[i];
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(42, 6), mistM.clone());
      mp.position.set(mx, my, mz);
      mp.layers.set(NOINK);
      R.add(mp); this.mistPlanes.push(mp); this.mistBase.push({ x: mx, y: my, z: mz, ph: i * 1.7 });
    }

    // ---- dust particles: small, soft warm-tan motes, visible only in the
    // construction shots 4-7 and at the nobles' feet in shot 15.
    // MeshBasicMaterial so they read bright from every camera angle (rule
    // as: Lambert boxes render near-black from a low camera), oscillation
    // instead of drift (rule an). FIX fix-round-1 (batch 1 stills S4-S7
    // scored 6.0-6.5): the old 160 opaque 0.28 m boxes falling 4.2 m read
    // as large cream PAPER RECTANGLES covering faces, torsos and props at
    // ~5 m camera distance. Now 90 boxes, 0.16 m, opacity 0.30, depthWrite
    // false, falling only 1.3 m so the dust stays below face height: a soft
    // haze at the builders' feet, never a veil over a face. ----
    const dustGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const dustM = new THREE.MeshBasicMaterial({ color: "#D8C8A8", transparent: true, opacity: 0.3, depthWrite: false });
    const N_D = 90;
    this.dust = new THREE.InstancedMesh(dustGeo, dustM, N_D);
    const dr = rng(SEED + 99);
    for (let i = 0; i < N_D; i++) {
      this.dustBase.push({ x: -6 + dr() * 12, y: 0.2 + dr() * 1.1, z: 6 + dr() * 6, ph: dr() * 6.28 });
    }
    this.dust.frustumCulled = false; this.dust.layers.set(NOINK); R.add(this.dust);

    // ---- grass tufts (instanced, sway in update) ----
    // No blade in the temple footprint, in the close-up cameras' near field
    // (a 0.55 m blade 1-2 m from the lens reads as a giant cone), or on the
    // ground-action line (x -7..7, z 9..11: the builders / nobles stand there).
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
    const N_G = 400, N_DG = 300;
    this.grassGreen = new THREE.InstancedMesh(bladeGeo, bladeM, N_G);
    this.grassDry = new THREE.InstancedMesh(bladeGeo, dryM, N_DG);
    for (let i = 0; i < N_G; i++) {
      let x = -65 + gr() * 150; let z = 28 + gr() * 24;
      [x, z] = clearPath(x, z);
      this.grassBase.push({ x, z, ph: gr() * 6.28, s: 0.7 + gr() * 0.9 });
    }
    for (let i = 0; i < N_DG; i++) {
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
    const birdM = lam("birdSukuh", () => ({ color: "#4A3428", emissive: "#241608", side: THREE.DoubleSide }));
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
      // FIX fix-round-2: was y 26-34, too high to ever be in frame (from the
      // S1 camera a bird at y 26 is ~39 deg above the look direction, past
      // the 33 deg half-fov, so no bird ever appeared in the S1 still). Now
      // y 15-21, so birds read in the upper sky of the wide shots.
      g.position.set(-50 + br2() * 80, 15 + br2() * 6, -12 + br2() * 30);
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

  /** TEMPORARY diagnostic (2026-12-06, wireframe-rectangles hunt): hide one
   *  scene part for a still render. Called from Inner AFTER update() every
   *  frame, so shot-visibility set by update() (sun disc/halo, linggaTop,
   *  mist, dust) is re-asserted first and the hide sticks for that frame.
   *  Pass "" for normal renders (hide nothing). The elimination workflow
   *  renders S12 f1164 once per part; whichever hide makes the bars vanish
   *  names the source. Remove after the rectangles are identified. */
  setDebugHide(part: string) {
    if (!part) return;
    switch (part) {
      case "pyramid": this.pyramidMeshes.forEach((m) => { m.visible = false; }); break;
      case "sky": this.sky.visible = false; break;
      case "lingga": this.linggaTop.visible = false; break;
      case "clouds": this.clouds.forEach((m) => { m.visible = false; }); break;
      case "lawu": this.lawuHills.forEach((m) => { m.visible = false; }); break;
      case "sun": this.sunDisc.visible = false; this.sunHalo.visible = false; break;
      default: break;
    }
  }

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
    // ---- sky, fog, sun disc / halo, clouds, Lawu tint ----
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
    // Lawu ridge tint per phase (unlit silhouette, fog off): pale in mist,
    // dark blue-green by day, purple-brown at dusk, hazy in dust.
    this.lawuMat.color.set(phase === "mist" ? "#93A393" : phase === "dusk" ? "#54404E" : phase === "dust" ? "#5C5A48" : "#2E4A3E");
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
    // ---- mist planes, visible only in mist-phase shots (S1, S22) ----
    // Oscillation only (rule an): x sways +-6 m, y bobs +-0.3 m, opacity
    // breathes 0.08..0.16. The base spots sit in open air south of the
    // pyramid (z 11-13), never inside the solid pyramid.
    const mistOn = phase === "mist";
    for (let i = 0; i < this.mistPlanes.length; i++) {
      const mp = this.mistPlanes[i], base = this.mistBase[i];
      mp.visible = mistOn;
      const x = base.x + Math.sin(t * 0.15 + base.ph) * 6;
      mp.position.set(x, base.y + Math.sin(t * 0.4 + base.ph) * 0.3, base.z);
      (mp.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.04 * Math.sin(t * 0.5 + base.ph);
    }
    // ---- dust hangs in the construction shots 4-7 + shot 15 (nobles' feet) ----
    // Oscillation in x, slow fall loop in y (rule an: no cumulative drift).
    this.dust.visible = (id >= 4 && id <= 7) || id === 15;
    if (this.dust.visible) {
      const fallH = 1.3; // FIX fix-round-1: was 4.2, dust reached face height and covered faces (batch 1 S4-S7).
      for (let i = 0; i < this.dustBase.length; i++) {
        const a = this.dustBase[i];
        const y = fallH - ((t * 0.5 + a.ph) % fallH);
        const x = a.x + Math.sin(t * 0.5 + a.ph) * 1.5;
        this.q.identity();
        this.m4.compose(this.v.set(x, Math.max(0.1, y), a.z), this.q, this.sc.set(1, 1, 1));
        this.dust.setMatrixAt(i, this.m4);
      }
      this.dust.instanceMatrix.needsUpdate = true;
    }
    // ---- shot-only props ----
    this.blocks.visible = id >= 4 && id <= 7;
    this.slabs.visible = id === 10 || id === 11;
    this.linggaTop.visible = id === 12;
    this.museum.visible = id === 13;
    this.punden.visible = id === 16 || id === 17;
    this.forestEdge.visible = id === 3;
    // FIX v2 shot-gated landmarks (rule bm): the tall temple is the S6
    // contrast only; the royal standard leans where Majapahit is named
    // (S5/S14) and lies fallen where the kingdom is dying (S15/S20/S21).
    this.tallTemple.visible = id === 6;
    // royal standard: leaning in S5/S14 (the kingdom counting its days),
    // fallen flat on the ground in S15/S20/S21 (cast down / dead).
    // Pose is set per shot: position + lean/fall rotation. The group origin
    // is the pole base; the fallen pose rotates about x so the pole lies
    // flat pointing north, disc face-up, group y 0.06 (the pole radius).
    const std = this.royalStandard;
    if (id === 5) { std.visible = true; std.position.set(1.8, 0, 9.3); std.rotation.set(0, 0, -0.17); }
    else if (id === 14) { std.visible = true; std.position.set(1.1, 0, 7.0); std.rotation.set(0, 0, -0.08); } // FIX v2 fix1: was (1.1, 0, 8.5) lean -0.17, sun disc cut at top-right corner at fov 50; moved 1.5 m further from camera + lean halved so the disc + finial sit fully in frame across the whole shot (probe: worst point disc right tip 97.3% at f1375); banner stays clear of the kala face (banner L ~66% vs face right edge ~61%)
    else if (id === 15) { std.visible = true; std.position.set(-1.0, 0.06, 10.0); std.rotation.set(-Math.PI / 2, 0, 0); }
    else if (id === 20 || id === 21) { std.visible = true; std.position.set(1.8, 0.06, 10.5); std.rotation.set(-Math.PI / 2, 0, 0); }
    else { std.visible = false; }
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
