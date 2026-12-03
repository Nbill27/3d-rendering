// Singhasari cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Riders sit on the code-built horses (world.ts): scale 0.65, feet at y 0.95, no blob
// (the horse body occludes the legs, so the rider reads as seated on the horse).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, KERTANEGARA, MENGCHI, MONGOL, PRAJURIT_JAWA, PRAJURIT_KEDIRI, JAYAKATWANG, WIJAYA,
  WARGA_1, WARGA_2, IBU, PEKERJA,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow,
} from "./toon";
import { FPS, SHOTS, riderX, RIDER_Z, mengchiX, mengchiZ, jayaMarchX, landX, wijayaChargeX, turnX, retreatX, SHIP_A, clamp01, smooth } from "./story";
import { LIGHTS, Phase } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: Phase = "dusk";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks ----------------
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

const CONTACT: Record<Phase, [number, number, number]> = {
  dusk: [0.22, 0.2, 0.3], night: [0.18, 0.18, 0.28],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "dusk" || LNAME === "night") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- per-shot staging ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

const KING: Who = { i: 1, o: KERTANEGARA, okey: "king" };
const ENVOY: Who = { i: 2, o: MENGCHI, okey: "envoy" };
const JAYA: Who = { i: 3, o: JAYAKATWANG, okey: "jaya" };
const WIJAYA_WHO: Who = { i: 4, o: WIJAYA, okey: "wijaya" };
/** Wijaya crowned: the same green armour, but with the gold crown (hat "crown",
 *  like Kertanegara and Jayakatwang) instead of the helm. No toon.ts change needed. */
const WIJAYA_KING: Who = { i: 4, o: { ...WIJAYA, hat: "crown" }, okey: "wijayaKing" };

/** a character walks +x (2 steps/s, right foot then left foot). mode "run" = the charge:
 *  constant 12 deg forward lean + high knee lift (toon.ts bodySide), so a single still
 *  reads as running, not strolling. FIX fix-batch-2 (parent score 6, shot 13): the
 *  column marched like a casual stroll; it now CHARGES. */
const walkX = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") => {
  const t = f / FPS, phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, 1, 0);
  const f2: FrontOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), lift: 60, ...fo };
  const s2: SideOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, f2, s2, scale));
  blob(out, x, 0, z, scale);
};

/** walkX mirrored: a character walks -x (2 steps/s, right foot then left foot).
 *  Same as walkX, but the view direction is (-1, 0) so the side view faces the
 *  walk direction (shot 27: the Mongols retreat west toward their ships). */
const walkNegX = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") => {
  const t = f / FPS, phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, -1, 0);
  const f2: FrontOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), lift: 60, ...fo };
  const s2: SideOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, f2, s2, scale));
  blob(out, x, 0, z, scale);
};

/** shot 2: four Mongol riders on the code-built horses, moving +x in a staggered
 *  zigzag (RIDER_Z) so they do not overlap from the SE camera. Scale 0.8, feet at
 *  y 0.95 (seated on the horse back), NO blob: the horse body occludes the legs,
 *  so the rider reads as seated. Side view (camera south of them).
 *  FIX round 2: spacing 3.2 -> 2.4 (tighter formation, fits the pulled-back camera).
 *  FIX round 4: scale 0.55 -> 0.65 - at 0.55 only the riders' heads read above the
 *  horse backs; bigger riders read as cavalry, not floating heads.
 *  FIX batch 1 (parent score 6): spacing 2.4 -> 2.0 (the 4-horse formation + horse
 *  length barely exceeded the frame width, leftmost horse cut at the edge);
 *  scale 0.65 -> 0.8 (riders too small to read at night). Horse spacing in
 *  world.ts must match (RIDER_SPACING in story.ts). */
const riders = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  for (let i = 0; i < 4; i++) {
    const x = riderX(f) + i * 2.0, z = RIDER_Z[i];
    const phase = q(((f + i * 4) / 15) % 1, 120);
    const view = viewOf(cam, x, z, 1, 0);
    const who: Who = { i: 10 + i, o: MONGOL, okey: `rider${i}` };
    const f2: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), lift: 55 };
    const s2: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), stomp: 1, stride: 1.1 * view.fs };
    out.places.push(person(cam, who, x, 0.95, z, view, f2, s2, 0.8));
  }
};

/** shot 3: fight at the gate - Singhasari guards vs Kediri attackers, facing each other.
 *  FIX (aturan wowo: visual harus cocok dengan kata VO): the VO at this moment says the
 *  killer was NOT the Mongols ("Dan yang membunuhnya, bukan bangsa Mongol"), so the
 *  attackers here are JAVANESE (Kediri) soldiers, not Mongols.
 *  FIX batch 1 (parent score 7): the two sides wore identical uniforms, so the fight
 *  did not read. Guards keep PRAJURIT_JAWA (brown jacket + gold sash); attackers now
 *  wear PRAJURIT_KEDIRI (dark slate jacket + red sash). Same differentiation carries
 *  into the scene-3 battle (batch 2). */
const fight = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const clash = 0.5 + 0.5 * Math.sin(t * 4); // swords rise and fall with the clash rhythm
  // Singhasari guards, facing the attackers (facing 1 = east)
  for (const [i, x, z] of [[20, -2, 7], [21, 0, 9], [22, 2, 7]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_JAWA, okey: `jawa${i}` }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 1, tilt: 8, wave: clash * 0.6 }, {}));
    blob(out, x, 0, z);
  }
  // Kediri attackers (Javanese), facing the guards (facing -1 = west)
  for (const [i, x, z] of [[30, -1, 9.5], [31, 1.5, 6.5]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_KEDIRI, okey: `kediri${i}` }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: -1, tilt: 8, wave: (1 - clash) * 0.6 }, {}));
    blob(out, x, 0, z);
  }
};

/** shot 6: Kertanegara on the terrace + two guards at the gate */
const kingCourt = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, KING, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: -4 }, {}, 1.08));
  blob(out, 0, 1.2, 13.8, 1.08);
  for (const [i, x] of [[22, -2], [23, 2]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_JAWA, okey: `guard${i}` }, x, 1.2, 14.5, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2 }, {}));
    blob(out, x, 1.2, 14.5);
  }
};

/** shot 7: envoy walks in (mengchiX/Z), Kertanegara waits on the terrace */
const envoyArrives = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  walkX(cam, f, out, ENVOY, mengchiX(f), mengchiZ(f), 463, { expr: "neutral" });
  out.places.push(person(cam, KING, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, point: 0.7 }, {}, 1.08));
  blob(out, 0, 1.2, 13.8, 1.08);
};

/** shot 8: Kertanegara reacts to the envoy's demand - stern, pointing at Mengchi
 *  (the insult). The envoy stands still at the end of his walk (1.5, 0, 9.5). */
const kingReacts = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, ENVOY, 1.5, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 2), facing: 0, tilt: 2 }, {}));
  blob(out, 1.5, 0, 9.5);
  out.places.push(person(cam, KING, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, point: 0.9 }, {}, 1.08));
  blob(out, 0, 1.2, 13.8, 1.08);
};

/** shot 10: close-up Mengchi (scar must read), Kertanegara behind him on the terrace.
 *  FIX round 1: Mengchi stood at z 11 ON the (floating) stair step, the step box
 *  occluding his torso; the king stood buried in the terrace. Both fixed. */
const scarClose = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, ENVOY, 1.5, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 2), facing: 0, tilt: 2 }, {}));
  blob(out, 1.5, 0, 9.8);
  out.places.push(person(cam, KING, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3 }, {}, 1.08));
  blob(out, 0, 1.2, 13.8, 1.08);
};

/** shot 13: Jayakatwang's column marches +x on the plain south of the gate (VO14-VO15:
 *  "Jayakatwang, penguasa Daha atau Kediri"). Two ranks: the front file (z -6,
 *  Jayakatwang leading) + a second file half a step behind at z -3.5, so the column
 *  reads as an ARMY in depth, not four men in a line. All Kediri (dark slate jacket
 *  + red sash), so the column reads as the enemy army, distinct from the Singhasari
 *  guards. The palace gate stands behind them to the north-east (the target of the
 *  march). FIX fix-batch-2 (parent score 6): the column strolled in a single file
 *  and the leader was invisible. Now: mode "run" (12 deg lean, high knees = a
 *  charge), Jayakatwang scale 1.25 + GOLD CROWN (toon.ts) + stern, and a second
 *  rank behind him. The camera (story.ts marchA/B) now tracks the leader close
 *  and low instead of watching from 22 m away. */
const march13 = (cam: CamInfo, f: number, out: Stage) => {
  const x = jayaMarchX(f);
  walkX(cam, f, out, JAYA, x, -6, 946, { expr: "stern" }, 1.25, "run");
  walkX(cam, f, out, { i: 32, o: PRAJURIT_KEDIRI, okey: "kediri32" }, x - 1.8, -6, 947, { expr: "stern" }, 1, "run");
  walkX(cam, f, out, { i: 33, o: PRAJURIT_KEDIRI, okey: "kediri33" }, x - 3.6, -6, 948, { expr: "stern" }, 1, "run");
  walkX(cam, f, out, { i: 34, o: PRAJURIT_KEDIRI, okey: "kediri34" }, x - 5.4, -6, 949, { expr: "stern" }, 1, "run");
  // second rank, half a step behind the front file, so the column has depth
  walkX(cam, f, out, { i: 35, o: PRAJURIT_KEDIRI, okey: "kediri35" }, x - 0.9, -3.5, 947, { expr: "stern" }, 1, "run");
  walkX(cam, f, out, { i: 36, o: PRAJURIT_KEDIRI, okey: "kediri36" }, x - 2.7, -3.5, 948, { expr: "stern" }, 1, "run");
  walkX(cam, f, out, { i: 37, o: PRAJURIT_KEDIRI, okey: "kediri37" }, x - 4.5, -3.5, 949, { expr: "stern" }, 1, "run");
};

/** shots 14 + 15: the battle at the gate - Singhasari guards vs Kediri attackers in a
 *  melee, Jayakatwang leading at the east flank with his sword raised (VO16:
 *  "melancarkan serangan terhadap Singhasari"). Same differentiation as shot 3:
 *  guards brown + gold sash, Kediri dark slate + red sash. The clash rhythm makes
 *  the swords rise and fall; shot 15 reuses the same staging under the "1292 M" text.
 *  FIX fix-batch-2 (parent score 7): the raised arm read as WAVING. All fighters now
 *  use swordUp (toon.ts): the raised hand grips the sword, so the blade reads as a
 *  strike. Attackers lean hard forward (tilt 13) into the charge; guards brace
 *  (tilt 6). Jayakatwang scale 1.25 + gold crown, sword held high (swordUp 0.9). */
const battleGate = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const clash = 0.5 + 0.5 * Math.sin(t * 4);
  // Singhasari guards, facing the attackers (facing 1 = east). FIX batch 2
  // (checker): the whole melee is shifted 1.5 m west so Jayakatwang (east flank)
  // stays in frame in shot 15's runtuh crane as well as shot 14.
  for (const [i, x, z] of [[40, -4, 8], [41, -2, 9.5], [42, 0, 7.5]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_JAWA, okey: `jawa${i}` }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 1, tilt: 6, swordUp: clash * 0.9 }, {}));
    blob(out, x, 0, z);
  }
  // Kediri attackers, facing the guards (facing -1 = west), leaning into the charge
  for (const [i, x, z] of [[50, -2.5, 6.5], [51, -0.5, 8.5], [52, 1.5, 6.5]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_KEDIRI, okey: `kediri${i}` }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: -1, tilt: 13, swordUp: (1 - clash) * 0.9 }, {}));
    blob(out, x, 0, z);
  }
  // Jayakatwang at the east flank, sword raised high, leading the attack
  out.places.push(person(cam, JAYA, 2.7, 0, 7.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 3), facing: -1, tilt: 12, swordUp: 0.9 }, {}, 1.25));
  blob(out, 2.7, 0, 7.5, 1.25);
};

/** shot 16: Kertanegara falls on the terrace (VO17: "Serangan itu berhasil mengalahkan
 *  Kertanegara"). The king's card rolls from upright to lying flat across the terrace
 *  over the first 40 frames (roll 0 -> -1.45 rad), limbs splayed (mode "fall"), so the
 *  fall itself animates; at the still frame (f1279) he is nearly fully down. The card
 *  pivots at the feet (0, 1.2, 13.8). FIX batch 2 round 2: the roll sign was wrong -
 *  positive roll put the head EAST (screen-left, cut at the frame edge, overlapping
 *  the fallen torch); negative roll lays the head WEST (screen-right), balancing the
 *  fallen torch on the east side and the throne in the centre. (Rotation order YXZ
 *  with yaw ~pi maps local -X to world +X, so the head goes west only for roll < 0.) */
const kingFalls = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const roll = -1.45 * smooth((f - 1249) / 40);
  const place = person(cam, KING, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "fall", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 0, headTilt: 12 }, {}, 1.08);
  place.roll = roll;
  out.places.push(place);
  blob(out, 0, 1.2, 13.8, 1.08);
};

/** shot 18: two Mongol soldiers stand on the deck of the nearest junk (ship A,
 *  deck top y 1.6 + ship base 0.05 = 1.65), facing east toward the beach they
 *  are about to land on (VO19: "Ketika pasukan Mongol akhirnya tiba di Jawa").
 *  They are small at 35 m, but they turn the shot from "ships" into "the army
 *  arrives". The ships bob ±5 cm, so the static deck height never visibly floats
 *  or sinks at this distance. Their positions are computed from SHIP_A (story.ts)
 *  + fixed local offsets along the keel (+5.5/+3, between main mast and bow),
 *  rotated by the ship yaw, so they stay on the deck wherever the ship moves. */
const deckCrew18 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const cos = Math.cos(SHIP_A.yaw), sin = Math.sin(SHIP_A.yaw);
  for (const [i, dx] of [[60, 5.5], [61, 3]] as const) {
    const x = SHIP_A.x + dx * cos, z = SHIP_A.z - dx * sin;
    out.places.push(person(cam, { i, o: MONGOL, okey: `deck${i}` }, x, 1.65, z, viewOf(cam, x, z, 1, 0),
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 1, tilt: 2 }, {}));
  }
};

/** shot 19: three Mongol soldiers wade ashore (VO20-VO21: "situasinya sudah berubah
 *  total. Kertanegara telah tewas"). They walk +x on the landX lane (from shallow
 *  water at x -54.5 onto the sand at x -28), staggered in a loose file so the
 *  landing reads as a group, not a single man. While they are west of x -38 the
 *  sea plane (y 0.05) clips their shins, so they read as wading in shallow water;
 *  east of it they step onto dry sand. */
const disembark19 = (cam: CamInfo, f: number, out: Stage) => {
  const x = landX(f);
  walkX(cam, f, out, { i: 62, o: MONGOL, okey: "land62" }, x, -5, 1463, { expr: "neutral" });
  walkX(cam, f, out, { i: 63, o: MONGOL, okey: "land63" }, x - 1.5, -6.5, 1464, { expr: "neutral" });
  walkX(cam, f, out, { i: 64, o: MONGOL, okey: "land64" }, x - 3, -3.5, 1465, { expr: "neutral" });
};

/** shot 22: three Mongol soldiers wait in the palace yard at night, in profile
 *  facing north toward the empty throne (VO25: "datang setelah raja itu sudah
 *  tidak ada"). They stand still (the wait is the beat: no one to punish), heads
 *  slightly turned, bows in hand (MONGOL outfit carries the bow in the rifle
 *  slot). The throne + fallen crown + fallen torch stand behind them to the
 *  north, so the empty palace tells the story with them. The group stands
 *  slightly east of centre (x -1.5..2.5): the camera looks north-west from the
 *  south-east, so a group centred on x 0 would push the west soldier to the
 *  frame's right edge (checker round 2: sx 0.961). */
const mongolWait22 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // FIX batch 3: the side view needs mode "stand" too. person() passes the front
  // opts to bodyFront but the side opts to bodySide, so an empty side opts ({})
  // defaulted to "march" and the waiting soldiers' legs splayed as if marching.
  for (const [i, x, z] of [[70, -1.5, 4], [71, 0.5, 2.5], [72, 2.5, 4]] as const) {
    out.places.push(person(cam, { i, o: MONGOL, okey: `wait${i}` }, x, 0, z, viewOf(cam, x, z, 0, 1),
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2, headTilt: -6 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 23: Raden Wijaya watches the war from the forest edge (VO26-VO27: "Tapi
 *  cerita belum selesai. Raden Wijaya, menantu Kertanegara"). He stands alone at
 *  (-25, 0, -22) in the Hutan Tarik cluster, in profile facing north toward the
 *  palace, stern, still: the watching is the beat, so he does NOT walk. The
 *  SideOpts mode is explicit ("stand") - the batch-3 lesson: an empty side opts
 *  defaults to "march" and the legs would splay. Scale 0.98 (the Bible: Wijaya
 *  is the slimmest of the kings). */
const wijayaWatch23 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, WIJAYA_WHO, -25, 0, -22, viewOf(cam, -25, -22, 0, 1),
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -4 }, { mode: "stand" }, 0.98));
  blob(out, -25, 0, -22, 0.98);
};

/** shot 24: Wijaya + the Mongols charge Kediri together (VO27-VO28: "berhasil
 *  bertahan dan kemudian bekerja sama dengan pasukan Mongol"). Same grammar as
 *  the shot-13 march, but the leader is Wijaya (green armour, scale 0.98) and
 *  the file behind him mixes Mongols (his new allies) with his own Javanese men
 *  in the second rank, so the alliance reads in the uniforms: green + Mongol
 *  brown + Javanese brown-gold, all charging the same way. All mode "run". */
const charge24 = (cam: CamInfo, f: number, out: Stage) => {
  const x = wijayaChargeX(f);
  walkX(cam, f, out, WIJAYA_WHO, x, -6, 2001, { expr: "stern" }, 0.98, "run");
  walkX(cam, f, out, { i: 80, o: MONGOL, okey: "mongol80" }, x - 1.8, -6, 2002, { expr: "stern" }, 1, "run");
  walkX(cam, f, out, { i: 81, o: MONGOL, okey: "mongol81" }, x - 3.6, -6, 2003, { expr: "stern" }, 1, "run");
  // second rank: Wijaya's Javanese men, half a step behind, so the charge has depth
  walkX(cam, f, out, { i: 82, o: PRAJURIT_JAWA, okey: "jawa82" }, x - 0.9, -3.5, 2002, { expr: "stern" }, 1, "run");
  walkX(cam, f, out, { i: 83, o: PRAJURIT_JAWA, okey: "jawa83" }, x - 2.7, -3.5, 2003, { expr: "stern" }, 1, "run");
};

/** shot 25: the battle at Kali Mas, the siege of Daha (VO28-29: "untuk mengalahkan
 *  Jayakatwang. Setelah Jayakatwang kalah"). Wijaya duels Jayakatwang on the west
 *  bank of the river (Wijaya at (21.5, 0, 24) facing east, Jayakatwang at
 *  (24, 0, 24) facing west), swords raised with the clash rhythm - FRONT view,
 *  like battleGate, because the sword only draws in bodyFront (bodySide has no
 *  sword pass). No background fighters: the narrow horizontal fov puts anything
 *  west of the duel off-frame right (checker round 1), so the duel + river +
 *  fort is the shot. The river glints behind them to the east, the Daha fort
 *  stands beyond it. */
const riverDuel25 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const clash = 0.5 + 0.5 * Math.sin(t * 4);
  out.places.push(person(cam, WIJAYA_WHO, 21.5, 0, 24, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 1, tilt: 10, swordUp: clash * 0.9 }, {}, 0.98));
  blob(out, 21.5, 0, 24, 0.98);
  out.places.push(person(cam, JAYA, 24, 0, 24, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 3), facing: -1, tilt: 12, swordUp: (1 - clash) * 0.9 }, {}, 1.25));
  blob(out, 24, 0, 24, 1.25);
};

/** shot 26: Wijaya turns on the Mongols (VO30: "Raden Wijaya justru berbalik
 *  menyerang pasukan Mongol"). He charges +x on the same lane as shot 24, but
 *  the two Mongols STAND facing him (west, toward the charge), shocked and
 *  leaning back: the reversal reads because in shot 24 the Mongols charged
 *  WITH him and here they face him as enemies. The camera stands north of the
 *  lane (shot 24's stood south), so the charge moves screen-left, the opposite
 *  direction to shot 24. */
const wijayaTurns26 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  walkX(cam, f, out, WIJAYA_WHO, turnX(f), -6, 2204, { expr: "stern" }, 0.98, "run");
  // The two Mongols stand close together west of the walkway (x -2.5 and -1.9,
  // on the dirt road, not the palace slabs) so both fit the frame with Wijaya:
  // at x 0.5 the second Mongol fell off-frame right (checker round 3, sx 1.07
  // at the interpolated fov 52). FIX fix-batch-4 (parent score 6): they stood
  // at x -1/0, ON the walkway slabs (x -1.5..1.5), so the yellow slabs read as
  // a stage under them. Mongol 87 sits at -1.9, not -1.5: -1.5 is exactly the
  // slab's west edge, so -1.9 keeps both feet clearly off the stone.
  for (const [i, x, z, expr] of [[86, -2.5, -6, "shock"], [87, -1.9, -6, "stern"]] as const) {
    out.places.push(person(cam, { i, o: MONGOL, okey: `mongol${i}` }, x, 0, z, viewOf(cam, x, z, -1, 0),
      { mode: "stand", expr, blink: lidAt(t, i), facing: 0, tilt: -6 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 27: the Mongols retreat to their ships (VO31: "Serangan balasan itu
 *  membuat pasukan Mongol meninggalkan Jawa"). Three Mongols march WEST along
 *  the landing lane (the shot-19 lane run backwards), in a loose file, bows in
 *  hand, toward the junks waiting 30 m behind them. Mode "march": an ordered
 *  withdrawal, not a panicked rout. */
const mongolRetreat27 = (cam: CamInfo, f: number, out: Stage) => {
  const x = retreatX(f);
  walkNegX(cam, f, out, { i: 88, o: MONGOL, okey: "mongol88" }, x, -5, 2310, { expr: "neutral" });
  walkNegX(cam, f, out, { i: 89, o: MONGOL, okey: "mongol89" }, x - 1.5, -6.5, 2311, { expr: "neutral" });
  walkNegX(cam, f, out, { i: 90, o: MONGOL, okey: "mongol90" }, x - 3, -3.5, 2312, { expr: "neutral" });
};

/** shot 30: the coronation (VO34: "dan menjadi raja pertamanya pada tahun 1293").
 *  Wijaya stands crowned on the first terrace of the Majapahit candi
 *  (46, 1.2, -21), scale 1.08 (king scale), stern, facing the camera - the
 *  crown + the temple behind him are the coronation. Two of his men kneel on
 *  the terrace flanks (mode "sit", front view, heads slightly bowed), 1.5 m in
 *  front of him and 1.2 m to the sides, so Wijaya stays unobstructed and the
 *  kneelers' feet stay well inside the frame (checker round 1: kneelers on the
 *  plaza at z -24 projected to sy 0.954, nearly cut at the bottom edge; round 2:
 *  kneelers at lateral ±1.7 m projected to sx 0.07/0.93, nearly cut at the side
 *  edges - moved to ±1.2 m, sx ~0.20/0.80).
 *  The gate halves sit beside the camera (story.ts coronaA/B), so they never
 *  enter this frame.
 *  FIX v1 stills: Wijaya stood at (46, 1.2, -21) on terrace 1, INSIDE terrace
 *  2's footprint (x 43..49, z -22..-16) - terrace 2's front wall (y up to 2.4)
 *  hid his whole body, only his crowned head showed. He now stands on
 *  terrace 2 itself (y 2.4, z -21.5, 0.5 m south of terrace 3's face), fully
 *  visible and elevated above the kneeling courtiers on terrace 1. */
const coronation30 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, WIJAYA_KING, 46, 2.4, -21.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2 }, {}, 1.08));
  blob(out, 46, 2.4, -21.5, 1.08);
  for (const [i, x] of [[91, 44.8], [92, 47.2]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_JAWA, okey: `kneel${i}` }, x, 1.2, -22.5, { side: false, mirror: false },
      { mode: "sit", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 0, headTilt: 4 }, {}));
    blob(out, x, 1.2, -22.5);
  }
};

/** shot 33: the city rising (VO37: "lahir kerajaan yang kelak menjadi salah
 *  satu kekuatan besar dalam sejarah Nusantara"). Wijaya + two guards stand on
 *  the second terrace, overlooking the plaza; below them the market is alive:
 *  five townspeople (WARGA_1, WARGA_2, IBU, PEKERJA - Indonesian civilians,
 *  no swords, no bonnets/tophats) stand at the stalls and in the centre aisle.
 *  All face south (front view): a market crowd facing the stalls/camera.
 *  FIX v1 stills: Wijaya + guards stood at (46/44.5/47.5, 1.2, -19) on terrace
 *  1, inside terrace 2's footprint - terrace 2's front wall hid them entirely.
 *  Moved onto terrace 2 (y 2.4, z -21.5), same spot as the coronation. */
const market33 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, WIJAYA_KING, 46, 2.4, -21.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2 }, {}, 1.08));
  blob(out, 46, 2.4, -21.5);
  for (const [i, x] of [[93, 44.5], [94, 47.5]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_JAWA, okey: `guard${i}` }, x, 2.4, -21.5, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2 }, {}));
    blob(out, x, 2.4, -21.5);
  }
  // market crowd on the plaza, at the stalls and in the centre aisle.
  // FIX checker round 1: ibu97/pekerja98 stood at x 42.5/50 (z -41), lateral
  // ±3.5-4 m at 11 m from the shot-33 lens - off-frame. Moved toward the axis
  // with the stalls (stalls now at x 43/49 and 44.5/47.5).
  const crowd: [number, Outfit, string, number, number][] = [
    [95, WARGA_1, "warga95", 43.5, -35],
    [96, WARGA_2, "warga96", 48.5, -35],
    [97, IBU, "ibu97", 44.5, -41],
    [98, PEKERJA, "pekerja98", 47.5, -41],
    [99, WARGA_2, "warga99", 46.5, -38],
  ];
  for (const [i, o, okey, x, z] of crowd) {
    out.places.push(person(cam, { i, o, okey }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2 }, {}));
    blob(out, x, 0, z);
  }
};

/** everything with a face in shot `id` at frame f (batch 1-5: shots 1-34;
 *  shots 31, 32, 34 have no characters). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 2) riders(cam, f, out);
  if (id === 3) fight(cam, f, out);
  if (id === 6) kingCourt(cam, f, out);
  if (id === 7) envoyArrives(cam, f, out);
  if (id === 8) kingReacts(cam, f, out);
  if (id === 10) scarClose(cam, f, out);
  if (id === 13) march13(cam, f, out);
  if (id === 14 || id === 15) battleGate(cam, f, out);
  if (id === 16) kingFalls(cam, f, out);
  if (id === 18) deckCrew18(cam, f, out);
  if (id === 19) disembark19(cam, f, out);
  if (id === 22) mongolWait22(cam, f, out);
  if (id === 23) wijayaWatch23(cam, f, out);
  if (id === 24) charge24(cam, f, out);
  if (id === 25) riverDuel25(cam, f, out);
  if (id === 26) wijayaTurns26(cam, f, out);
  if (id === 27) mongolRetreat27(cam, f, out);
  if (id === 30) coronation30(cam, f, out);
  if (id === 33) market33(cam, f, out);
  return out;
};
export { LIGHTS };
