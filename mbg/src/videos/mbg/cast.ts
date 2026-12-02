// MBG cast as lit flat sprites in the 3D world (bridge cast.ts machinery, MBG roles).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, NARATOR_WARGA, ANAK_SD, ANAK_2, IBU_MBG, GURU, PETUGAS_DAPUR, PEKERJA,
  Outfit, Expr, FrontOpts, SideOpts, fxContact, fxShadow, townsfolk,
} from "./toon";
import { FPS, SHOTS, narWalk1X, narWalk6Z, kidWalk6Z, narWalk16X, roadWalkX, staffWalk25X, narWalk29X, walk30X, workerWalk35X, clamp01 } from "./story";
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
    this.mesh.renderOrder = 0; this.mesh.layers.set(NOINK);
    this.mesh.visible = false;
    parent.add(this.mesh);
    ROOTS.add(parent);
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
let LNAME: Phase = "morning";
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

// ---------------- life: blinks and reaction timing ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
/** expression snaps (seconds): ironic smile (shot 5, f459 = 15.3 s) */
const SWAPS: Record<number, number[]> = { 5: [15.3] };
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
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
  morning: [0.2, 0.21, 0.33], midday: [0.2, 0.21, 0.33], golden: [0.22, 0.2, 0.3],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  {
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

const NAR: Who = { i: 1, o: NARATOR_WARGA, okey: "nar" };
const KID1: Who = { i: 3, o: ANAK_SD, okey: "kid1" };
const KID2: Who = { i: 4, o: ANAK_2, okey: "kid2" };
const IBU: Who = { i: 5, o: IBU_MBG, okey: "ibu" };
const GURU_W: Who = { i: 6, o: GURU, okey: "guru" };
const DAPUR: Who = { i: 7, o: PETUGAS_DAPUR, okey: "dapur" };

/** narrator walks +x along a lane (right foot then left foot) */
const narWalk = (cam: CamInfo, f: number, out: Stage, xOf: (f: number) => number, startF: number, prop: FrontOpts["prop"] = null, z = 2) => {
  const t = f / FPS, x = xOf(f), phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, 1, 0);
  const who: Who = NAR;
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), lift: 60, prop };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 1.25 * view.fs, prop: prop === "basket" || prop === "bucket" ? "bucket" : undefined };
  out.places.push(person(cam, who, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** narrator walks -x along a lane (shot 29: west past the landmarks, in
 *  profile away from the tracking camera). No gesture while walking: SideOpts
 *  has no point/hold in march mode, only push mode. */
const narWalkWest = (cam: CamInfo, f: number, out: Stage, xOf: (f: number) => number, z: number, startF: number) => {
  const t = f / FPS, x = xOf(f), phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, -1, 0);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), lift: 60 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, NAR, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** narrator stands at (x, 0, z), front view, with the given front options */
const narStand = (cam: CamInfo, f: number, out: Stage, x: number, z: number, fo: FrontOpts) => {
  const t = f / FPS;
  out.places.push(person(cam, NAR, x, 0, z, { side: false, mirror: false }, { ...fo, blink: lidAt(t, 1, SWAPS[shotIdOf(f)] ?? []) }, {}));
  blob(out, x, 0, z);
};
/** shot id of frame f (for the expression-snap table) */
const shotIdOf = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b)?.id ?? 1;

/** a background neighbour walking +x in the yard (z 6), townsfolk outfit */
const passerby = (cam: CamInfo, f: number, out: Stage, x0: number, z: number, i: number) => {
  const t = f / FPS, x = x0 + (f % 90) * 0.03, phase = q(((f / 15) + i) % 1, 120);
  const view = viewOf(cam, x, z, 1, 0);
  const who: Who = { i, o: townsfolk(i), okey: `nb${i}` };
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, i), lift: 55 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, i), stomp: 1, stride: 1.1 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** a child standing at the lunch table eating: hand scoops toward the mouth (hold target
 *  near the mouth, bobbing slowly so the eating reads in motion, not as a frozen pose) */
const kidEat = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number) => {
  const t = f / FPS;
  const scoop = Math.round(565 + 18 * Math.sin(t * 2.5));
  out.places.push(person(cam, who, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, who.i), facing: 0, tilt: 3, hold: { side: 1, at: [335, scoop] } }, {}));
  blob(out, x, 0, z);
};

/** a child standing at the lunch table NOT eating: arms hang, head bowed at the full tray.
 *  The stillness (no scoop, no hand) is what reads as "diam, tidak makan" in shot 7. */
const kidQuiet = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number) => {
  const t = f / FPS;
  out.places.push(person(cam, who, x, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, who.i), facing: 0, tilt: 3, headTilt: 10 }, {}));
  blob(out, x, 0, z);
};

/** shot 35: a worker walks east along the road outside the gate toward the
 *  school, carrying a stack of boxes in front of his chest (front view: the
 *  camera sits west of him, so he walks toward it). Orange shirt + cap +
 *  hammer read him as a worker; the boxes read as the goods he carries. */
const workerWalk = (cam: CamInfo, f: number, out: Stage, xOf: (f: number) => number, startF: number) => {
  const t = f / FPS, x = xOf(f), phase = q(((f - startF) / 12) % 1, 120);
  const view = viewOf(cam, x, -5, 1, 0);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 8), lift: 55, prop: "boxes" };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 8), stomp: 1, stride: 1.1 * view.fs, prop: "bucket" };
  out.places.push(person(cam, { i: 8, o: PEKERJA, okey: "pekerja" }, x, 0, -5, view, fo, so));
  blob(out, x, 0, -5);
};

/** shot 6: a child walks north through the gate (z -6 -> 4) in profile from the east camera */
const kidWalk = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, startF: number) => {
  const t = f / FPS, z = kidWalk6Z(f), phase = q(((f - startF) / 12) % 1, 120);
  const view = viewOf(cam, x, z, 0, 1);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), lift: 55 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), stomp: 1, stride: 1.1 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** shot 6: the narrator walks north beside the children, x = -3.5 */
const narWalkZ = (cam: CamInfo, f: number, out: Stage, startF: number) => {
  const t = f / FPS, z = narWalk6Z(f), phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, -3.5, z, 0, 1);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), lift: 60 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, NAR, -3.5, 0, z, view, fo, so));
  blob(out, -3.5, 0, z);
};

/** shot 18: a child or the mother walks east along the road (z -5) toward the school gate,
 *  in a line receding from the camera, which looks west along the road */
const roadWalk = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, startF: number) => {
  const t = f / FPS, phase = q(((f - startF) / 12) % 1, 120);
  const view = viewOf(cam, x, -5, 1, 0);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), lift: 55 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), stomp: 1, stride: 1.1 * view.fs };
  out.places.push(person(cam, who, x, 0, -5, view, fo, so));
  blob(out, x, 0, -5);
};

/** shot 25: a kitchen staff member walks east along the road toward the gate
 *  carrying a stack of food boxes in front of his chest (front view: the camera
 *  tracks east of him, so he walks toward it). */
const staffWalk = (cam: CamInfo, f: number, out: Stage, xOf: (f: number) => number, startF: number) => {
  const t = f / FPS, x = xOf(f), phase = q(((f - startF) / 12) % 1, 120);
  const view = viewOf(cam, x, -5, 1, 0);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 7), lift: 55, prop: "boxes" };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 7), stomp: 1, stride: 1.1 * view.fs, prop: "bucket" };
  out.places.push(person(cam, DAPUR, x, 0, -5, view, fo, so));
  blob(out, x, 0, -5);
};

/** shot 30: a child or the mother walks west along the road toward home,
 *  in a line receding from the camera, which looks west along the road.
 *  Mirror of roadWalk (shot 18), facing -x. Side view: the group walks away
 *  from the camera, so the mother cannot wave in profile (SideOpts has no wave).
 *  `z` staggers the walk lane: the three walkers share the road but not one
 *  sightline, or they stack into one blob (shot 30 first pass). */
const roadWalkWest = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, startF: number, z = -5) => {
  const t = f / FPS, phase = q(((f - startF) / 12) % 1, 120);
  const view = viewOf(cam, x, z, -1, 0);
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), lift: 55 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, who.i), stomp: 1, stride: 1.1 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** shots 2 and 19: the clinic queue. SAME people in the SAME order every time
 *  (calm waiting, not growing). Mother first, then the child, then one citizen;
 *  the narrator stands apart at (-27.5, 0, 6) looking on. */
const CLINIC_Q = [-30, -28.5, -27];
const clinicQueue = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // mother, reaching sideways toward her child (hold target on her left side)
  out.places.push(person(cam, IBU, CLINIC_Q[0], 0, 8.0, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, 5), facing: 0, tilt: 4, hold: { side: -1, at: [430, 520] } }, {}));
  blob(out, CLINIC_Q[0], 0, 8.0);
  // the child, quiet, looking down at the ground (head tilt down).
  // 2026-12-02: stands half a step forward-left of the queue line (-29.0, 7.2, was
  // -28.5, 8.0): from the new east-side shot-2 camera he was directly behind the
  // narrator and only his red cap showed. Same person, same order in the queue.
  out.places.push(person(cam, KID1, -29.0, 0, 7.2, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, 3), facing: 0, tilt: 3, headTilt: 8 }, {}));
  blob(out, -29.0, 0, 7.2);
  // one more citizen waiting, checking the time (head tilt + slight lean)
  const shuffle = Math.sin(t * 0.7) * 0.06;
  out.places.push(person(cam, { i: 7, o: townsfolk(7), okey: "q7" }, CLINIC_Q[2] + shuffle, 0, 8.0, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 3, headTilt: -6 }, {}));
  blob(out, CLINIC_Q[2] + shuffle, 0, 8.0);
};

/** shot 3: classroom terrace - two children at the desks eating, teacher at the third desk,
 *  narrator in the yard in front, pointing at the children (the "Bayangkan" beat) */
const terrace = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // narrator in the yard, pointing right at the children on the terrace.
  // 2026-12-02 fix round 3: point 1 -> 0.35. At point 1 the hand + finger reached
  // sx ~0.97-1.0 and were cut by the right frame edge; at 0.35 the hand lands at
  // sx ~0.93, fully in frame, still a clear diagonal point toward the children.
  narStand(cam, f, out, -4, 7, { mode: "stand", expr: "smile", blink: lidAt(t, 1), facing: 0, tilt: 3, point: 0.35 });
  // ANAK_SD eats at the first desk; ANAK_2 raises a hand at the second desk.
  // 2026-12-02: ANAK_2 at (-5, 11.1), behind the second desk (was -6, 11.1, where the
  // close shot-3 camera put him directly behind the narrator and hid him).
  const scoop = Math.round(565 + 18 * Math.sin(t * 2.5));
  out.places.push(person(cam, KID1, -6.5, 0.4, 11.1, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 3), facing: 0, tilt: 3, hold: { side: 1, at: [335, scoop] } }, {}));
  blob(out, -6.5, 0.4, 11.1);
  out.places.push(person(cam, KID2, -5, 0.4, 11.1, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 4), facing: 0, tilt: 3, wave: 0.85 }, {}));
  blob(out, -5, 0.4, 11.1);
  // teacher at the third desk, warm open gesture
  out.places.push(person(cam, GURU_W, -3.5, 0.4, 11.6, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
  blob(out, -3.5, 0.4, 11.6);
};

/** shot 4: kitchen staff member in the open in front of the serving counter, carrying
 *  trays (background only). Was (29.5, 9.5) behind the counter: only the hairnet showed
 *  above the lunch boxes. (32.8, 9.2) was tried first but projects off the LEFT edge:
 *  this camera maps east to screen-left, so anything east of x 31 is out of frame.
 *  (27, 8.0) stands south of the counter (counter z 8.6-9.4), in front of it, sx 0.17,
 *  so the white apron + hairnet read fully. */
const kitchenStaff = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, DAPUR, 27, 0, 8.0, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 4, hold: { side: 1, at: [322, 545] } }, {}));
  blob(out, 27, 0, 8.0);
};

/** shot 6: mother waves from the yard while the children walk in */
const gateMother = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, IBU, -6, 0, 2, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 5), facing: 1, tilt: 3, wave: 0.7 }, {}));
  blob(out, -6, 0, 2);
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const t = f / FPS;
  if (id === 1) {
    narWalk(cam, f, out, narWalk1X, 0);
    kidEat(cam, f, out, KID1, -7, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
    // passerby at (-8, 6.5): at f36 she stands at x -6.92, sx 0.83, right side of the
    // frame, clear of the narrator's head (was -7, z 6: she ended up right behind it)
    passerby(cam, f, out, -8, 6.5, 5);
  }
  if (id === 2) {
    clinicQueue(cam, f, out);
    narStand(cam, f, out, -27.5, 6, { mode: "stand", expr: "nervous", blink: lidAt(t, 1), facing: -1, tilt: 5, headTilt: -4 });
  }
  if (id === 3) { terrace(cam, f, out); }
  if (id === 4) {
    // narrator stops and looks left at the kitchen (head turn, no point: the point arm
    // extends to the image's right, away from the kitchen, and read as a wave).
    // 2026-12-02 fix round 3: left hand half-raised toward the kitchen (hold at
    // canvas [200, 565], chest height, screen-left) so the pose is no longer arms
    // straight down; right arm stays hanging. A speaking gesture, not a wave.
    narStand(cam, f, out, 19, 5, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: -1, tilt: 6, hold: { side: -1, at: [200, 565] } });
    kitchenStaff(cam, f, out);
  }
  if (id === 5) {
    // irony beat: neutral, then a stern (sceptical) frown with the head shake, never a smile
    const expr: Expr = f < 448 ? "neutral" : "stern";
    const headTilt = f < 448 ? -6 : f < 470 ? 6 : -3; // quiet head shake, then settles
    narStand(cam, f, out, 8, 2, { mode: "stand", expr, blink: lidAt(t, 1, SWAPS[5]), facing: 0, tilt: 3, headTilt });
    // passerby on the road to the east (background, blurred by DOF)
    passerby(cam, f, out, 10, -4, 3);
  }
  if (id === 6) {
    kidWalk(cam, f, out, KID1, -1.5, 492);
    kidWalk(cam, f, out, KID2, 1.5, 492);
    narWalkZ(cam, f, out, 492);
    gateMother(cam, f, out);
  }
  if (id === 7) {
    // lunch table, quiet child: the child stands on the SOUTH side of the table (full
    // body visible, looking down at the tray on the table), narrator leans in from the
    // south-east, teacher at the north side. The child does NOT eat: arms hang, head
    // bowed, tray full in front of him. Serious and calm, no medical scene.
    // 2026-12-02 fix: child moved to the south side (was -8.5, 6.3, hidden behind the
    // table with only his head showing) and the group shifted east (was x -7) so the
    // potted shrub at (-7, 2.2) no longer covers the narrator's feet. Hold target
    // [500, 470] (was [340, 620], read as hanging: the target must clear the torso's
    // edge to read as a reach toward the child).
    // 2026-12-02 fix round 3: trio re-staged west (narrator -5 -> -5.8, child -6 -> -6.9,
    // teacher -3.5 -> -4.6) to compensate the shot-7 camera rotating west (look -5.9)
    // to push the school sign out of frame; verified: narrator sx 0.58, child 0.87,
    // teacher 0.16, all in frame.
    narStand(cam, f, out, -5.8, 3.2, { mode: "stand", expr: "nervous", blink: lidAt(t, 1), facing: 1, tilt: 10, headTilt: -2, hold: { side: 1, at: [500, 470] } });
    kidQuiet(cam, f, out, KID1, -6.9, 4.2);
    out.places.push(person(cam, GURU_W, -4.6, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 3, headTilt: 6 }, {}));
    blob(out, -4.6, 0, 6.3);
  }
  if (id === 8) {
    // data board: narrator stands west of it, left hand raised toward the board.
    // The board is screen-LEFT of him, so the point arm (screen-right) would aim away
    // from it; the left hold is the gesture that reads, as in shot 4.
    // 2026-12-02 fix: hold target [100, 470] (was [200, 520], read as a hanging arm:
    // the target must clear the torso's edge to read as a reach).
    // Passerby at x0 8.4 stands at x 9.9 at f860, sx 0.69, clear of the narrator's head
    // (2026-12-02 fix round 3: was x0 8, head at sx 0.74, half hidden behind the
    // narrator's head at sx 0.83).
    narStand(cam, f, out, 10, 1, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, hold: { side: -1, at: [100, 470] } });
    passerby(cam, f, out, 8.4, 10, 3);
  }
  if (id === 9) {
    // closer on the board: the narrator has stepped to the board's west edge (10.2, 5.5),
    // left hand toward the text. Same camera position as shot 8, fov zoom 54 -> 44.
    // 2026-12-02 fix: hold target [100, 470] (was [200, 500], read as a hanging arm).
    narStand(cam, f, out, 10.2, 5.5, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, hold: { side: -1, at: [100, 470] } });
  }
  if (id === 10) {
    // firm face close-up; DOF on (story.ts). Passerby behind, blurred.
    // 2026-12-02 fix: hold removed (was [335, 520], read as a hand on the belly, a
    // distraction in a face close-up; shot 5 carries the same beat with the face alone).
    // 2026-12-02 fix round 3: passerby x0 10.15 -> 10.5, stands at x 10.65 at f1175,
    // head sx 0.24, clear of the narrator's head (was sx 0.38, poking out behind it).
    narStand(cam, f, out, 10, 5, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3 });
    passerby(cam, f, out, 10.5, 8, 4);
  }
  if (id === 11) {
    // narrator turns toward the old block (screen-right of him), right hand toward it.
    // 2026-12-02 fix: camera moved EAST of the block (was south-west, where the shade
    // tree covered the crack and most of the front wall); narrator at (51, 4) (was
    // (38.3, 3.2) on the old camera); hold target [500, 470] so the reach clears the
    // torso and reads as a gesture toward the crack.
    narStand(cam, f, out, 51, 4, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 1, tilt: 3, hold: { side: 1, at: [500, 470] } });
  }
  if (id === 12) {
    // budget board: narrator stands east of it (board is screen-right of him), right
    // hand open toward the board as the topic changes.
    // 2026-12-02 fix: hold target [500, 470] (was [340, 600], read as hanging);
    // 2026-12-02 fix round 4: passerby was at (-12.9, 10) and projected to sx 0.19,
    // dead-centre behind the narrator's head (sx 0.08-0.30), so he was invisible in
    // the still. Now he walks the south paving at z 5: at f1323 he stands at x -14.7
    // (sx ~0.87, sy 0.49-0.70), clear of the narrator, the board and the right edge;
    // he enters from the right edge during the shot and walks left in front of the
    // board's west end.
    narStand(cam, f, out, -12, 1, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, hold: { side: 1, at: [500, 470] } });
    passerby(cam, f, out, -16.59, 5, 3);
  }
  if (id === 13) {
    // budget board again (VO09a): same framing as shot 12, but the narrator POINTS at the
    // board with a finger (point 0.8, was an open-hands hold in shot 12) and a second
    // passerby walks the north paving at z 10 (sx ~0.94 at f1429, right edge, clear of the
    // narrator and the board). 2026-12-02 fix: the south passerby (x0 -16.59, z 5) is
    // REMOVED: at f1429 he stood at sx ~0.76, directly in front of the board, covering
    // the "H" of "RUPIAH" so the board read "RUPIA". The north passerby walks BEHIND the
    // board's plane (z 10 vs board z 8.44) and cannot cover its text.
    narStand(cam, f, out, -12, 1, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, point: 0.8 });
    passerby(cam, f, out, -19, 10, 4);
  }
  if (id === 14) {
    // closer on the budget board: narrator has stepped to the board's west edge (-12.2, 5.5),
    // right hand points at the text (point 0.5: the board is screen-RIGHT of him, so the
    // point arm aims at it; the left hold used first read as an arm pointing off the left
    // frame edge, its hand cut). Mirror of shot 9 about x -1.
    narStand(cam, f, out, -12.2, 5.5, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, point: 0.5 });
  }
  if (id === 15) {
    // wide gesture: "Angka yang luar biasa besar." Both arms out (left hold + right point),
    // narrator at (-4.5, 3) just south of the lunch table, children eating at the table
    // behind him. 2026-12-02 fix: narrator (-5.5 -> -4.5, 3) and kid1 (-6 -> -5.5, 6.3):
    // kid2 (tan cap) was half hidden behind the narrator's head at (-4.5, 6.3) with the
    // narrator at (-5.5, 3); the new seats put kid1 at sx ~0.85, kid2 at sx ~0.65, both
    // clear of the narrator (sx ~0.30) and of the right edge.
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3, hold: { side: -1, at: [100, 470] }, point: 0.8 });
    kidEat(cam, f, out, KID1, -5.5, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
  }
  if (id === 16) {
    // narrator walks east toward the old block (x 34 -> 42 at z 2); camera tracks him.
    narWalk(cam, f, out, narWalk16X, 1649);
  }
  if (id === 17) {
    // old block again, closer than shot 11: narrator at (51, 4) points at the crack with
    // a finger (point 0.9, was an open-hands hold in shot 11), stern face. The old-block
    // yard shrubs (51, 2), (52.5, 3), (49, 6.5) dress the foreground as in shot 11.
    narStand(cam, f, out, 51, 4, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 1, tilt: 3, point: 0.9 });
  }
  if (id === 18) {
    // long road to school: two children with backpacks walk east with their mother, in a
    // line receding from the camera (lead child, second child 1.5 m behind, mother 3 m
    // behind), camera looks west along the road.
    const x = roadWalkX(f);
    roadWalk(cam, f, out, KID1, x, 1822);
    roadWalk(cam, f, out, KID2, x - 1.5, 1822);
    roadWalk(cam, f, out, IBU, x - 3, 1822);
  }
  if (id === 19) {
    // clinic queue, SAME people and order as shot 2 (clinicQueue): mother, child,
    // citizen. The narrator returns to the same spot (-27.5, 6) with the same pose,
    // so the two clinic shots cut together as one visit.
    clinicQueue(cam, f, out);
    narStand(cam, f, out, -27.5, 6, { mode: "stand", expr: "nervous", blink: lidAt(t, 1), facing: -1, tilt: 5, headTilt: -4 });
  }
  if (id === 20) {
    // SIAGA BENCANA sign + hills: narrator stands just west of the sign (43, 2),
    // turned toward it (facing -1: east is screen-left for this north-looking
    // camera). Camera looks 7 deg west of due north (story.ts) so the big north
    // hill's ridge reads left of the old block. Verified with proj_check_b4.py:
    // narrator sx 0.45, sign sx 0.11-0.40, hill ridge sx 0.64 at sy 0.40.
    narStand(cam, f, out, 43, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: -1, tilt: 3, headTilt: 3 });
  }
  if (id === 21) {
    // lunch table happy: same seats as shot 15 (verified), teacher added at the
    // table's east end serving (wave 0.55, as on the terrace). Narrator smiles and
    // nods (headTilt 4); both children eat. Camera is lunchHappy (story.ts): the
    // shot-15 look cut the school sign's "S", this one reads it fully.
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "smile", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 4 });
    kidEat(cam, f, out, KID1, -5.5, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
    out.places.push(person(cam, GURU_W, -3.2, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
    blob(out, -3.2, 0, 6.3);
  }
  if (id === 22) {
    // yard facing the kitchen, question beat: same spot and camera as shot 4, both
    // arms out (left hold toward the kitchen + right point, as in shot 15).
    narStand(cam, f, out, 19, 5, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: -1, tilt: 3, headTilt: 4, hold: { side: -1, at: [100, 470] }, point: 0.8 });
    kitchenStaff(cam, f, out);
  }
  if (id === 23) {
    // kitchen doorway: narrator south-west of the counter (21, 5), left hand toward
    // the door (east = screen-left); staff carries trays in the doorway (30.3, 9.7),
    // east of the lunch boxes so his upper body reads above the counter. Verified
    // with proj_check_b4.py: narrator sx 0.80, staff sx 0.30, door, sign, counter
    // and lunch boxes all in frame. (22.5, 6) was tried first: the yard crates at
    // (21, 5.5)/(22.5, 6.5) hid the narrator's feet, and the staff at (29, 9.6)
    // hid behind the lunch boxes with only his hairnet showing.
    narStand(cam, f, out, 21, 5, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: -1, tilt: 3, hold: { side: -1, at: [100, 470] } });
    out.places.push(person(cam, DAPUR, 30.3, 0, 9.7, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 4, hold: { side: 1, at: [322, 545] } }, {}));
    blob(out, 30.3, 0, 9.7);
  }
  if (id === 24) {
    // food crates by the door: narrator east of the kitchen (35, 6), left hand
    // toward the east crate stacks (screen-left for this west-looking camera);
    // staff stacks boxes beside the east crates (32, 8.8). Camera is cratesA/B
    // (story.ts): east of the kitchen, looking west along the front wall.
    // Verified with proj_check_b4.py: narrator sx 0.79, crates E sx 0.14, door,
    // sign and counter all in frame; the west crate stack sits behind the
    // narrator (accepted). The second east stack (35.8, 10.5) is out of frame.
    narStand(cam, f, out, 35, 6, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: -1, tilt: 3, hold: { side: -1, at: [100, 470] } });
    out.places.push(person(cam, DAPUR, 32, 0, 8.8, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 4, hold: { side: 1, at: [322, 545] } }, {}));
    blob(out, 32, 0, 8.8);
  }
  if (id === 25) {
    // road, food boxes carried toward the school: the narrator stands on the
    // road's north edge at (-12, -4) watching the boxes pass (1 m north of the
    // staff's lane, so the staff passes clear of him); the staff walks east
    // toward the gate carrying a stack of lunch boxes. Verified with proj_check_b5.py: narrator
    // sx 0.27, staff sx 0.63. One staff member only, as the storyboard says.
    narStand(cam, f, out, -12, -4, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: -2 });
    staffWalk(cam, f, out, staffWalk25X, 2681);
  }
  if (id === 26) {
    // budget board again, sharpest question: same board framing as shot 12
    // (keys 1-2), then the push-in to the face (key 3, DOF from f2861). The
    // passerby walks the south paving at z 5 (as in shot 12); at f2881 he
    // stands at (-13, 5), sx 0.84, clear of the narrator's head.
    narStand(cam, f, out, -12, 1, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3 });
    passerby(cam, f, out, -13.03, 5, 3);
  }
  if (id === 27) {
    // school + children: same seats as shot 21, but the narrator POINTS at the
    // school and the children (left hold + right point, as in shot 15) instead
    // of smiling and nodding. kid1 moved east to (-5.2, 6.3): with the new
    // west camera he sat at sx 0.95 at (-5.5, 6.3); at (-5.2, 6.3) he lands
    // at sx ~0.90. Verified with proj_check_b5.py: narrator sx 0.34, school
    // sign sx 0.19..0.86, teacher sx 0.54.
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, hold: { side: -1, at: [100, 470] }, point: 0.8 });
    kidEat(cam, f, out, KID1, -5.2, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
    out.places.push(person(cam, GURU_W, -3.2, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
    blob(out, -3.2, 0, 6.3);
  }
  if (id === 28) {
    // lunch table: the narrator gestures at the tray, then past it (right hold
    // toward the child at the tray, as in shot 7); both children eat, teacher
    // at the north side. Cameras reuse shot 7 (lunchQuiet). Verified with
    // proj_check_b5.py: narrator sx 0.58, kid1 sx 0.87, kid2 sx 0.38, teacher
    // sx 0.16, hopscotch court in the foreground.
    narStand(cam, f, out, -5.8, 3.2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 3, hold: { side: 1, at: [500, 470] } });
    kidEat(cam, f, out, KID1, -6.9, 4.2);
    kidEat(cam, f, out, KID2, -5.5, 6.3);
    out.places.push(person(cam, GURU_W, -4.6, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 3, headTilt: 6 }, {}));
    blob(out, -4.6, 0, 6.3);
  }
  if (id === 29) {
    // long glide across the landmarks: the narrator walks west at z 3 past the
    // school, the terrace (teacher + children at the desks) and the clinic.
    // The terrace group is staged for the whole shot so it reads when the
    // camera passes it mid-glide; two children play in the yard near the clinic
    // for the still (f3259: narrator sx 0.55, clinic sign sx 0.54..0.73).
    // No point gesture while walking: SideOpts has no point/hold in march mode.
    narWalkWest(cam, f, out, narWalk29X, 3, 3164);
    // terrace: teacher at the third desk, children eating / raising a hand
    // (same seats as shot 3, without the narrator).
    const scoop = Math.round(565 + 18 * Math.sin(t * 2.5));
    out.places.push(person(cam, KID1, -6.5, 0.4, 11.1, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 3), facing: 0, tilt: 3, hold: { side: 1, at: [335, scoop] } }, {}));
    blob(out, -6.5, 0.4, 11.1);
    out.places.push(person(cam, KID2, -5, 0.4, 11.1, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 4), facing: 0, tilt: 3, wave: 0.85 }, {}));
    blob(out, -5, 0.4, 11.1);
    out.places.push(person(cam, GURU_W, -3.5, 0.4, 11.6, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
    blob(out, -3.5, 0.4, 11.6);
    // two children playing in the yard near the clinic (for the still)
    out.places.push(person(cam, KID1, -24, 0, 5, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 3), facing: 0, tilt: 3, wave: 0.5 }, {}));
    blob(out, -24, 0, 5);
    out.places.push(person(cam, KID2, -22, 0, 6.5, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 3 }, {}));
    blob(out, -22, 0, 6.5);
  }
  if (id === 30) {
    // safe street: children walk west toward home with their mother, in a line
    // receding from the camera; the narrator stands on the verge by the
    // LINGKUNGAN AMAN sign (-38, -1.5) watching them come. The sign faces east
    // (world.ts) so it reads from this west-looking camera; it moved west to
    // x -42 so the mother cannot cover its south end. The mother cannot wave
    // in profile (SideOpts has no wave), so she just walks.
    // 2026-12-02 fix: the three walkers shared one sightline (all z -5) and
    // stacked into one blob, the mother almost entirely hidden behind the two
    // children. Now staggered in z (lead -5.4, kid2 -5.5, mother -5.2): at
    // f3345 they land at sx 0.89 / 0.80 / 0.68, separated and clear of the sign
    // (verified with proj_check_b5.py).
    const x = walk30X(f);
    roadWalkWest(cam, f, out, KID1, x, 3272, -5.4);
    roadWalkWest(cam, f, out, KID2, x - 2, 3272, -5.5);
    roadWalkWest(cam, f, out, IBU, x - 4, 3272, -5.2);
    narStand(cam, f, out, -38, -1.5, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 4 });
  }
  if (id === 31) {
    // counting trays: the narrator stands south of the lunch table (same seats
    // as shots 15/21/27) and points at the stack of trays on the table (world.ts:
    // 4 stacked trays at (-4, 5.45)), right arm diagonal toward it, head tilted
    // as if counting; both children eat, teacher serves at the east end.
    // Cameras reuse shot 21 (lunchHappy, proven: sign reads fully). kid1 at
    // (-5.2, 6.3) (was -5.5): with the lunchHappy camera he sat at sx 0.95,
    // 10% cut at the right edge (the accepted shot-21 residual, not repeated).
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 6, point: 0.6 });
    kidEat(cam, f, out, KID1, -5.2, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
    out.places.push(person(cam, GURU_W, -3.2, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
    blob(out, -3.2, 0, 6.3);
  }
  if (id === 32) {
    // turn to the old block, counting stops: narrator at (51, 4) as in shots
    // 11/17, turned toward the block (facing 1, head turned), arms down, stern.
    // Cameras reuse shot 11 (oldBlock, proven: door, crack, broken window in frame).
    narStand(cam, f, out, 51, 4, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 1, tilt: 3, headTilt: -4 });
  }
  if (id === 33) {
    // lunch table, "Gratis memang.": same seats as shot 21, narrator smiles and
    // nods (headTilt 4), both children eat, teacher serves. Cameras reuse shot 21.
    // kid1 at (-5.2, 6.3), as in shot 31 (was -5.5: sx 0.95, 10% cut at the edge).
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "smile", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 4 });
    kidEat(cam, f, out, KID1, -5.2, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
    out.places.push(person(cam, GURU_W, -3.2, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
    blob(out, -3.2, 0, 6.3);
  }
  if (id === 34) {
    // number board, "Tapi anggarannya bukan gratis.": same board framing as
    // shot 26 (keys 1-2), then the push-in to the face (key 3, DOF from f3731).
    // The passerby walks the south paving at z 5; x0 -14.83 puts him at x -13
    // at f3751 (sx ~0.84, as in shot 26), clear of the narrator's head.
    narStand(cam, f, out, -12, 1, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3 });
    passerby(cam, f, out, -14.83, 5, 3);
  }
  if (id === 35) {
    // street outside the gate: narrator stands on the road's north verge
    // (-8, -3.5) gesturing at the street (both arms, as in shot 15); the
    // worker walks east toward the gate carrying boxes; one citizen walks the
    // road east at z -4. A second citizen was tried first: the two citizens
    // project within 0.03 of each other at the right edge and stack into one
    // blob, so only one walks here (the worker is the second street figure).
    // Camera is street35 (story.ts): north of the road looking south-east, so
    // the gate pillars + SEKOLAH sign read behind him. Narrator at (-8, -3.5):
    // the west pillar lands at sx ~0.44, just clear of his left edge (sx ~0.46).
    narStand(cam, f, out, -8, -3.5, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 3, hold: { side: -1, at: [100, 470] }, point: 0.6 });
    workerWalk(cam, f, out, workerWalk35X, 3786);
    passerby(cam, f, out, -5.2, -4, 2);
  }
  if (id === 36) {
    // narrator direct to camera, firm but calm: same face framing as shot 5
    // (face5 cameras, DOF from f3854); passerby on the road to the east,
    // blurred, as in shot 5. x0 11.8 (was 10): at f3909 he stands at x 12.97,
    // sx ~0.77, clear of the narrator's head; at x0 10 he landed dead-centre
    // behind it (sx 0.47), the same defect fixed in shots 8/10/12.
    narStand(cam, f, out, 8, 2, { mode: "stand", expr: "stern", blink: lidAt(t, 1), facing: 0, tilt: 3 });
    passerby(cam, f, out, 11.8, -4, 3);
  }
  if (id === 37) {
    // golden yard: the narrator stands with the two children beside him
    // (VO27, "Jadi, kalau memang tujuannya membangun generasi emas...").
    // Cameras reuse shot 27 (schoolPoint, proven: sign sx 0.19..0.86).
    // Verified with proj_check_b7.py: narrator sx 0.34, kid1 0.79, kid2 0.17.
    // The children nod (headTilt 4, as in shot 21) and smile.
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "smile", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 2 });
    out.places.push(person(cam, KID1, -5.9, 0, 3.6, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 3), facing: 0, tilt: 3, headTilt: 4 }, {}));
    blob(out, -5.9, 0, 3.6);
    out.places.push(person(cam, KID2, -3.1, 0, 3.6, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 4), facing: 0, tilt: 3, headTilt: 4 }, {}));
    blob(out, -3.1, 0, 3.6);
  }
  if (id === 38) {
    // golden lunch table + classroom: same seats as shot 21/33 (verified),
    // teacher serves at the east end, both children eat, narrator smiles and
    // nods (headTilt 4). Cameras reuse shot 21 (lunchHappy, proven).
    // The golden light phase (lights.ts / grade.ts) makes this read as late
    // afternoon, not a repeat of the midday lunch shots.
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "smile", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: 4 });
    kidEat(cam, f, out, KID1, -5.2, 6.3);
    kidEat(cam, f, out, KID2, -4.5, 6.3);
    out.places.push(person(cam, GURU_W, -3.2, 0, 6.3, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 6), facing: 0, tilt: 3, wave: 0.55 }, {}));
    blob(out, -3.2, 0, 6.3);
  }
  if (id === 39) {
    // tray close, golden: narrator at (-5.2, 3) points past the tray stack
    // toward the school (point 0.8, right arm diagonal, as in shot 27);
    // both children eat at the table behind. Cameras are trayClose (story.ts):
    // narrator sx 0.47, tray stack sx 0.26, school wall + roof behind.
    // Verified with proj_check_b7.py. 2026-12-02 fix: narrator was (-4.5, 3),
    // sx 0.13, and his left hand was cut by the left frame edge; kid2 was
    // (-4.5, 6.3), sx 0.46, directly behind the moved narrator, so he moved
    // west to (-6.0, 6.3), sx 0.87, clear of both. SHOTLIST lists only the
    // narrator for this shot; the children eating are the same lunch-table
    // life as shots 28/31/33.
    narStand(cam, f, out, -5.2, 3, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, point: 0.8 });
    kidEat(cam, f, out, KID1, -5.2, 6.3);
    kidEat(cam, f, out, KID2, -6.0, 6.3);
  }
  if (id === 40) {
    // wide golden yard: the narrator stands with the two children beside him,
    // calm and firm (VO30, "...dengan kebijakan yang tepat."), children
    // standing tall. Cameras are wideGolden (story.ts): slow crane up,
    // sign sx 0.05..0.73, narrator 0.27, kids 0.18/0.79. The flag pole is out
    // of frame at this width (same accepted limitation as shot 20's houses:
    // flag + full sign cannot share one portrait frame); the school, yard
    // and hopscotch foreground carry the shot.
    narStand(cam, f, out, -4.5, 3, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3 });
    out.places.push(person(cam, KID1, -5.9, 0, 3.6, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 3), facing: 0, tilt: 3 }, {}));
    blob(out, -5.9, 0, 3.6);
    out.places.push(person(cam, KID2, -3.1, 0, 3.6, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, 4), facing: 0, tilt: 3 }, {}));
    blob(out, -3.1, 0, 3.6);
  }
  return out;
};
export { LIGHTS };
