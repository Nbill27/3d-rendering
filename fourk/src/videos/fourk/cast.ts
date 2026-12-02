// 4K cast as lit flat sprites in the 3D world (bridge cast.ts machinery, 4K roles).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, NARATOR, IBU_PASAR, ANTRE, PEKERJA, PETUGAS_LOKET, KID,
  Outfit, Expr, FrontOpts, SideOpts, fxContact, fxShadow, townsfolk,
} from "./toon";
import { FPS, SHOTS, narWalk1X, narWalk6X, narWalk7X, narWalk18X, narWalk21X, narWalk32X, narWalk33X, clamp01, smooth } from "./story";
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
let LNAME: Phase = "day";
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
/** expression snaps (seconds): ironic smile (shot 11), firm face (shot 29), ironic smile (shot 35) */
const SWAPS: Record<number, number[]> = { 11: [29.4], 29: [85.0], 35: [105.0] };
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
  day: [0.2, 0.21, 0.33], dusk: [0.22, 0.2, 0.3],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day" || LNAME === "dusk") {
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

const NAR: Who = { i: 1, o: NARATOR, okey: "nar" };

/** narrator walks +x along the road (2 steps/s, 1.0 m steps, right foot then left foot) */
const narWalk = (cam: CamInfo, f: number, out: Stage, xOf: (f: number) => number, startF: number, prop: FrontOpts["prop"] = null) => {
  const t = f / FPS, x = xOf(f), phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, 2, 1, 0);
  const who: Who = NAR;
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), lift: 60, prop };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 1.25 * view.fs, prop: prop === "basket" || prop === "bucket" ? "bucket" : prop === "bags" ? "bags" : undefined };
  out.places.push(person(cam, who, x, 0, 2, view, fo, so));
  blob(out, x, 0, 2);
};

/** narrator stands at (x, 0, z), front view, with the given front options */
const narStand = (cam: CamInfo, f: number, out: Stage, x: number, z: number, fo: FrontOpts) => {
  const t = f / FPS;
  out.places.push(person(cam, NAR, x, 0, z, { side: false, mirror: false }, { ...fo, blink: lidAt(t, 1, SWAPS[shotIdOf(f)] ?? []) }, {}));
  blob(out, x, 0, z);
};
/** shot id of frame f (for the expression-snap table) */
const shotIdOf = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b)?.id ?? 1;

/** a background neighbour walking +x on the north sidewalk (z 6), townsfolk outfit */
const passerby = (cam: CamInfo, f: number, out: Stage, x0: number, z: number, i: number) => {
  const t = f / FPS, x = x0 + (f % 90) * 0.03, phase = q(((f / 15) + i) % 1, 120);
  const view = viewOf(cam, x, z, 1, 0);
  const who: Who = { i, o: townsfolk(i), okey: `nb${i}` };
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, i), lift: 55 };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, i), stomp: 1, stride: 1.1 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** shot 10: a citizen crosses the sidewalk in front of the office carrying a form
 *  (Batch 2 fix: the story beat "citizen passes with a form" had no citizen staged).
 *  Walks +x from x0, no wrap (the passerby helper wraps every 90 f, which would pop
 *  mid-shot); x0 23 and 0.03 m/f end at x 25.7, a sliver at the left edge by f845.
 *  (Batch 2 fix pass 2: x0 moved to 21.5 so he ends at x 24.2 and stays fully in frame
 *  for the whole shot at a natural walk speed; slowing him to 0.02 m/f would make his
 *  feet slide, since the leg cycle is fixed at 15 f.) */
const formWalk = (cam: CamInfo, f: number, out: Stage, x0: number, z: number, i: number, startF: number) => {
  const t = f / FPS, x = x0 + (f - startF) * 0.03, phase = q(((f / 15) + i) % 1, 120);
  const view = viewOf(cam, x, z, 1, 0);
  const who: Who = { i, o: townsfolk(i), okey: `fm${i}` };
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, i), lift: 55, prop: "form" };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, i), stomp: 1, stride: 1.1 * view.fs, prop: "form" };
  out.places.push(person(cam, who, x, 0, z, view, fo, so));
  blob(out, x, 0, z);
};

/** shots 9, 19, 26: the service counter queue. SAME people in the SAME order every time
 *  (it has not moved: that is the joke). ANTRE first, then three queue citizens; the clerk
 *  stamps slowly behind the counter at (23, 0.4, 14). Front view (the queue faces the
 *  counter, north; the camera is south, so the queue reads as a waiting line).
 *  (Batch 2 fix: the queue stands on the terrace at y 0.4, not y 0, so their legs are no
 *  longer buried in the terrace slab; the clerk moved from z 14.5, inside the old solid
 *  office block, to z 14 in the recessed service hall.)
 *  (Batch 2 fix pass 2: the clerk moved from x 24 to x 23. At x 24 he stood directly
 *  behind the MOHON BERSABAR sign, which hid him completely in shot 9; at x 26 the
 *  diagonal camera still put him behind the sign. x 23 is the only spot that is visible
 *  in shot 9 (the sight line to his head crosses the sign plane west of the sign, and on
 *  screen he sits in the gap between ANTRE and the next citizen, clear of the sign by
 *  ~80 px) and still in frame in the shot 19/26 close-ups (x 22.3 would push him out of
 *  the close-up frame). */
/* (Fix 9, user: "kurang rame di short antriannya": the queue was only 5 small, spread-out
 * people, so it now runs 7 strong, same people in the same order in shots 9, 19 and 26.
 * ANTRE first, then six citizens; the gap between x 21.5 and x 24 keeps the clerk at x 23
 * visible between them, and the tail bunches up (1.5 m gaps) toward the counter. New
 * citizens use townsfolk(12/13/14) for fresh coat colours (12/13/14 % 6 = 0/1/2, unlike
 * q3/q4/q5's 3/4/5) and varied heights via scale (0.92 / 1.06 / 0.97).)
 * (Fix 10: the fix-9 queue still hid the signs, because the citizens at x 24 and x 26 stood
 * directly in front of the sabar sign and the board (the fix-9 checker never modelled
 * citizens as occluders), the citizen at x 22 hid behind the x 20.5 column, and the one at
 * x 28.5 hid behind the x 26 column. The queue is now 7 people in two dense clusters with
 * a gap x 22..27.5 exactly where the sign and board are, so both read whole: q14 + ANTRE +
 * q3 at x 18.5/20/21 (1-1.5 m apart), then q4/q5/q12/q13 at x 27.5/29.5/31/32.5 (1.5-2 m
 * apart). The east tail runs past the frame edge in shots 9/26, which reads as the queue
 * continuing; all 7 are in frame in shot 19. The clerk at x 23 stays visible above the x 21
 * citizen. The 7th person at x 18.5 is the only spot the proj_fix10 checker accepts (x 19
 * hides behind the lamp pole, x 34 is out of frame everywhere); its only flag is the
 * boundary frame f1648, which is shot 20's first frame in the render, not shot 19's.) */
const QUEUE_X = [18.5, 20, 21, 27.5, 29.5, 31, 32.5];
const queue = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // ANTRE second in line (x 20), holding his form, checking the time (head tilt + slight lean)
  out.places.push(person(cam, { i: 2, o: ANTRE, okey: "ant" }, QUEUE_X[1], 0.4, 11.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 2), facing: 0, tilt: 4, headTilt: -6 }, {}));
  blob(out, QUEUE_X[1], 0.4, 11.5);
  // six more citizens, same order every shot, small shuffle in place (no forward movement)
  const shuffle = Math.sin(t * 0.7) * 0.06;
  const others: (Who & { scale: number })[] = [
    { i: 14, o: townsfolk(14), okey: "q14", scale: 1 },
    { i: 3, o: townsfolk(3), okey: "q3", scale: 0.95 },
    { i: 4, o: townsfolk(4), okey: "q4", scale: 1.04 },
    { i: 5, o: townsfolk(5), okey: "q5", scale: 0.92 },
    { i: 12, o: townsfolk(12), okey: "q12", scale: 1.06 },
    { i: 13, o: townsfolk(13), okey: "q13", scale: 0.97 },
  ];
  const otherX = [QUEUE_X[0], QUEUE_X[2], QUEUE_X[3], QUEUE_X[4], QUEUE_X[5], QUEUE_X[6]];
  others.forEach((who, k) => {
    const x = otherX[k] + shuffle * (k % 2 ? 1 : -1);
    out.places.push(person(cam, who, x, 0.4, 11.5 + (k % 2 ? 0.3 : 0), { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, who.i), facing: 0, tilt: 3 }, {}, who.scale));
    blob(out, x, 0.4, 11.5);
  });
  // clerk behind the counter, stamping slowly (lean cycles with a slow stamp rhythm)
  const stampTilt = 6 + 3 * Math.sin(t * 1.8);
  out.places.push(person(cam, { i: 6, o: PETUGAS_LOKET, okey: "lok" }, 23, 0.4, 14, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: stampTilt }, {}));
  blob(out, 23, 0.4, 14);
};

/** shots 15, 32, 33: worker sweeps the street at (x, 0, 3), leaning forward in profile.
 *  (Fix 16: he used to stand static with NO broom at all, so in shot 32 he never entered
 *  the tracking camera's frame and in shot 33 his arm read as standing by a traffic cone.
 *  He now holds a broom (prop "broom" in the side view) and in shots 32-33 he walks east,
 *  staying 2 m ahead of the narrator (proj_fix16: d=2 is clean at every frame of both
 *  shots, no screen overlap with the narrator, broom in frame; no static x works, the
 *  tracking cameras pan 3 m per shot). Shot 15 keeps its static x=2.) */
const workerSweep = (cam: CamInfo, f: number, out: Stage, x: number | ((f: number) => number)) => {
  const t = f / FPS;
  const wx = typeof x === "function" ? x(f) : x;
  const sweep = 0.5 + 0.5 * Math.sin(t * 2.2); // slow sweeping rhythm
  out.places.push(person(cam, { i: 7, o: PEKERJA, okey: "pek" }, wx, 0, 3, { side: true, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 1, tilt: 8 },
    { mode: "push", pose: q(0.4 + 0.5 * sweep, 40), expr: "neutral", blink: lidAt(t, 7), prop: "broom" }));
  blob(out, wx, 0, 3);
};

/** shot 20: market stall, mother counts money at (46, 0, 12) with her basket; narrator watches at (42, 0, 10)
 *  (Batch 4 fix: she used to just stand with the basket, so the "counts money" beat never read;
 *  now she holds a stack of notes in front of her waist and flicks the top note with a slow pulse,
 *  while the basket still hangs from her other hand.) */
const market = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const moneyK = q(0.5 + 0.5 * Math.sin(t * 3.2), 40); // one note flicks every ~2 s as she counts
  out.places.push(person(cam, { i: 8, o: IBU_PASAR, okey: "ibu" }, 46, 0, 12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 8), facing: 0, tilt: 4, prop: ["money", moneyK] }, {}));
  blob(out, 46, 0, 12);
  out.places.push(person(cam, NAR, 42, 0, 10, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 4 }, {}));
  blob(out, 42, 0, 10);
};

/** shot 22: house yard, worker fixes his own roof (on the roof, y 4.07, hammer taps); mother mends clothes nearby
 *  (Batch 4 fix: the worker stood at y 3.4, but the house roof slope at z 12 is y 4.07 (eave y 3.6 at
 *  z 11.1, ridge y 5.1 at z 14), so his feet were 0.67 m under the roof surface and the front wall hid
 *  him; now he stands ON the slope. The mother used to just stand with a basket, so the "mends
 *  clothes" beat never read; now she holds a folded cloth and the needle stitches with a pulse.) */
const yard = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const k = 0.5 + 0.5 * Math.sin(t * 5); // hammer strike cycle
  out.places.push(person(cam, { i: 7, o: PEKERJA, okey: "pek" }, -48, 4.07, 12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 8, prop: ["hammer", q(k, 40)] }, {}));
  const mendK = q(0.5 + 0.5 * Math.sin(t * 2.6), 40); // one stitch every ~2.4 s
  out.places.push(person(cam, { i: 8, o: IBU_PASAR, okey: "ibu" }, -45, 0, 12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 8), facing: 0, tilt: 4, prop: ["mend", mendK] }, {}));
  blob(out, -45, 0, 12);
};

/** shot 24: citizens applaud politely; narrator in the foreground with a raised eyebrow
 *  (Batch 4 fix: the old staging put the narrator at (24, 0, 2) and the citizens at (21.5, 4.5)
 *  and (27, 4.5), but the old close camera looked up at the banner, so all of them were 20-35
 *  deg off-axis and out of frame; the new positions put the narrator at (20, 0, 2) in the
 *  foreground with the new "sceptic" expression (one eyebrow raised at the banner's claim)
 *  and the two citizens at (20, 0, 5) and (26, 0, 5.5), all inside the new wide camera.)
 *  (Fix 14: the celebration moved to the town square. The narrator stands at (20, -4) in
 *  the foreground, the four citizens at (21, -7), (24, -8), (25, -7.5) and (26, -7)
 *  under the banner; the sceptic expression is unchanged. The first two citizens sit
 *  clear of the narrator's line of sight now (was (22, -7) and (23.5, -8), both hidden
 *  behind his head from the close camera). proj_fix14: all in frame at start/mid/end,
 *  banner 100% visible.) */
const applause = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  narStand(cam, f, out, 20, -4, { mode: "stand", expr: "sceptic", blink: lidAt(t, 1), facing: 0, headTilt: -4, tilt: 4 });
  // (Fix 9: four applauding citizens now, not two, so the celebration reads like a crowd
  // showing off; the narrator stays sceptic in the foreground as the contrast.)
  // (Fix 10: the citizen at (28, 5) sat exactly on the shot-24 camera's right edge, so only
  // three were visible; the four now sit at (20, 5), (23, 6), (25, 5.5) and (26.5, 5),
  // all inside the frame per the proj_fix10 checker.)
  for (const [i, x, z] of [[3, 21, -7], [4, 24, -8], [5, 25, -7.5], [12, 26, -7]] as const) {
    const who: Who = { i, o: townsfolk(i), okey: `ap${i}` };
    out.places.push(person(cam, who, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "smile", blink: lidAt(t, i), facing: 0, wave: 0.85, tilt: 3 }, {}));
    blob(out, x, 0, z);
  }
};

/** shot 30: narrator with neighbours, calm together
 * (Fix 11: the old group (-4, -6.5, -1.5) put IBU_PASAR out of frame for the whole shot
 * and ANTRE half out at the mid and end frames, with the zebra crossing under their feet
 * filling the lower ~45%. The new group tightens around the narrator at (-2.5, 0, 2):
 * IBU at (-3.3, 0, 2.6) with her basket, ANTRE at (-1.7, 0, 1.4), all east of the
 * zebra's east edge (x -3.5), so the zebra sits at the left of the frame instead of
 * under the group. A child runs past on the north sidewalk.) */
const together = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  narStand(cam, f, out, -2.5, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3 });
  out.places.push(person(cam, { i: 8, o: IBU_PASAR, okey: "ibu" }, -3.3, 0, 2.6, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 8), facing: 0, tilt: 3, prop: "basket" }, {}));
  blob(out, -3.3, 0, 2.6);
  out.places.push(person(cam, { i: 2, o: ANTRE, okey: "ant" }, -1.7, 0, 1.4, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 2), facing: 0, tilt: 3 }, {}));
  blob(out, -1.7, 0, 1.4);
  kidRun(cam, f, out);
};

/** shot 30: a child runs past on the north sidewalk, +x from x -3 at 0.09 m/f, no wrap.
 * (Fix 11: the "a child runs past" beat had no child staged. KID outfit, mode "run";
 * he walks into the frame from the left around f2650 and is at the right side by the
 * mid frame f2684, having run past by the end of the shot.) */
const kidRun = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, x = -3 + (f - 2633) * 0.09, phase = q(((f / 15) + 11) % 1, 120);
  const view = viewOf(cam, x, 6.5, 1, 0);
  const who: Who = { i: 11, o: KID, okey: "kid30" };
  const fo: FrontOpts = { phase, expr: "neutral", mode: "run", blink: lidAt(t, 11), lift: 55 };
  const so: SideOpts = { phase, expr: "neutral", mode: "run", blink: lidAt(t, 11), stomp: 1, stride: 1.1 * view.fs };
  out.places.push(person(cam, who, x, 0, 6.5, view, fo, so));
  blob(out, x, 0, 6.5);
};

// shot 15: the three "kerja" words (f1237-1248, f1258-1271, f1279-1292) snap the raised
// hand up; between counts it relaxes, so the arm reads as three finger counts, not a held wave.
// shot 29: the stern expression swaps in at f2550 (SWAPS[29] = [85.0]); the firm pointing
// gesture ramps in with it, so the "firm gesture snap" reads. (Fix 11: his arms hung
// down for the whole shot before.)
const sternPoint = (f: number) => smooth((f - 2550) / 6) * 0.9;

const countSnap = (f: number) => {
  const pulse = (a: number, b: number) => smooth((f - (a - 4)) / 8) * (1 - smooth((f - (b - 2)) / 8));
  return 0.45 + 0.5 * Math.max(pulse(1237, 1248), pulse(1258, 1271), pulse(1279, 1292));
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const t = f / FPS;
  if (id === 1) { narWalk(cam, f, out, narWalk1X, 0); passerby(cam, f, out, -7, 6, 2); }
  if (id === 2) { narStand(cam, f, out, -6, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, look: 1, tilt: 6, headTilt: -6 }); passerby(cam, f, out, -5.3, 6, 3); }
  if (id === 3) { narStand(cam, f, out, -4, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 6, point: 1 }); passerby(cam, f, out, -1.5, 6, 4); }
  if (id === 4) { narStand(cam, f, out, -4, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 6, point: 1 }); }
  if (id === 5) { narStand(cam, f, out, -2, 2, { mode: "stand", expr: "smile", blink: lidAt(t, 1), facing: 0, tilt: 4, hold: { side: 1, at: [322, 545] } }); }
  if (id === 6) { narWalk(cam, f, out, narWalk6X, 454); passerby(cam, f, out, 4, 6, 5); }
  if (id === 7) { narWalk(cam, f, out, narWalk7X, 520); }
  if (id === 8) { narStand(cam, f, out, 3, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 4, headTilt: -4 }); }
  if (id === 9) queue(cam, f, out);
  if (id === 10) { narStand(cam, f, out, 20, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 6, headTilt: 13, wave: 0.9, lookUp: 1 }); formWalk(cam, f, out, 21.5, 6, 6, 769); }
  if (id === 11) { const expr: Expr = f < 880 ? "neutral" : "smile"; narStand(cam, f, out, 20, 2, { mode: "stand", expr, blink: lidAt(t, 1, SWAPS[11]), facing: 0, headTilt: -3, tilt: 3 }); }
  if (id === 12) { narStand(cam, f, out, 22, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 4, hold: { side: 1, at: [330, 420] } }); }
  if (id === 13) { narStand(cam, f, out, -12, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 6, point: 1 }); }
  if (id === 14) { narStand(cam, f, out, -10, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 4, wave: 0.55, headTilt: 6 }); }
  if (id === 15) { narStand(cam, f, out, -6, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 4, wave: countSnap(f) }); workerSweep(cam, f, out, 2); }
  if (id === 16) { narStand(cam, f, out, -4, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3 }); }
  if (id === 17) { narStand(cam, f, out, 0, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 6, wave: 0.7 }); }
  if (id === 18) { narWalk(cam, f, out, narWalk18X, 1471); }
  if (id === 19) queue(cam, f, out);
  if (id === 20) market(cam, f, out);
  if (id === 21) { narWalk(cam, f, out, narWalk21X, 1733, "bags"); }
  if (id === 22) yard(cam, f, out);
  // shot 23: narrator looks up at the banner from (22, 0, -6) at the town square, with
  // three citizens applauding
  // (Batch 4 fix: the old staging had the narrator alone at (24, 0, 2) and no
  // applauding citizen at all, and the old camera looked up at the banner, so he was 20 deg
  // off-axis and out of frame for the whole shot; the new positions sit inside the new wide
  // camera, and the lamp moved x 22 -> x 20 so its pole no longer cuts the banner's "L".)
  // (Fix 9: the narrator now keeps his sceptic expression here too (raised eyebrow, ironic
  // look up), not a smile: the others celebrate the bare-minimum achievement, he does not
  // believe it. Three applauding citizens now, not one.)
  // (Fix 10: the two added citizens at (27, 5) and (20, 6) fell outside the shot-23 camera's
  // narrow frame, so only one was ever visible; the three now sit at (24, 6), (25, 7) and
  // (27, 8), all inside the frame per the proj_fix10 checker.)
  // (Fix 14: the celebration moved to the town square (alun-alun), x 19..31, z -13..-4, a
  // different place from the office front. The narrator stands at (22, -6) on the square's
  // paving, the three citizens at (24, -8), (25.5, -7.5) and (26.5, -8) under the banner;
  // the sceptic look (headTilt + lookUp) is unchanged. proj_fix14: all in frame at
  // start/mid/end, banner 100% visible.)
  if (id === 23) {
    narStand(cam, f, out, 22, -6, { mode: "stand", expr: "sceptic", blink: lidAt(t, 1), facing: 0, tilt: 4, headTilt: 13, lookUp: 1 });
    for (const [i, x, z] of [[3, 24, -8], [4, 25.5, -7.5], [5, 26.5, -8]] as const) {
      out.places.push(person(cam, { i, o: townsfolk(i), okey: `ap${i}` }, x, 0, z, { side: false, mirror: false },
        { mode: "stand", expr: "smile", blink: lidAt(t, i), facing: 0, wave: 0.85, tilt: 3 }, {}));
      blob(out, x, 0, z);
    }
  }
  if (id === 24) applause(cam, f, out);
  if (id === 25) { narStand(cam, f, out, 7, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 4, wave: 0.55, headTilt: 6 }); }
  if (id === 26) queue(cam, f, out);
  if (id === 27) { narStand(cam, f, out, 8.5, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 3, headTilt: -6 }); }
  if (id === 28) { narStand(cam, f, out, 18, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, tilt: 6, point: 1 }); }
  // (Fix 11: a citizen with a form walks past on the north sidewalk behind him, z 7 from
  // x 17.5, in frame from ~f2520 and crossing the background by the mid frame, blurred by
  // the shot's DOF; the "background neighbours pass" beat had no neighbour before.)
  if (id === 29) { const expr: Expr = f < 2550 ? "neutral" : "stern"; narStand(cam, f, out, 16, 2, { mode: "stand", expr, blink: lidAt(t, 1, SWAPS[29]), facing: 0, tilt: 4, point: sternPoint(f) }); formWalk(cam, f, out, 17.5, 7, 9, 2511); }
  if (id === 30) together(cam, f, out);
  if (id === 31) { narStand(cam, f, out, -26, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: -1, tilt: 4, headTilt: 6 }); }
  if (id === 32) { narWalk(cam, f, out, narWalk32X, 2848); workerSweep(cam, f, out, (ff) => narWalk32X(ff) + 2.5); }
  if (id === 33) { narWalk(cam, f, out, narWalk33X, 2914); workerSweep(cam, f, out, (ff) => narWalk33X(ff) + 2.5); }
  if (id === 34) { narStand(cam, f, out, -10, 2, { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 4, openHands: f < 3030 ? undefined : 1, headTilt: 4 }); }
  if (id === 35) { const expr: Expr = f < 3150 ? "neutral" : "smile"; narStand(cam, f, out, -12, 2, { mode: "stand", expr, blink: lidAt(t, 1, SWAPS[35]), facing: 1, tilt: 6, wave: 0.55 }); }
  return out;
};
export { LIGHTS };
