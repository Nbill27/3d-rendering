// Papua cast as lit flat sprites in the 3D world (bridge cast.ts machinery, Papua roles).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, WARGA_1, WARGA_2, IBU, ANAK, PETUGAS,
  Outfit, Expr, FrontOpts, SideOpts, fxContact, fxShadow,
} from "./toon";
import { FPS, SHOTS, wargaX, crewX, fireFrontX, wetlandX, clamp01 } from "./story";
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
/** expression snaps (seconds): villager notices the flame, worried face, child raises the cloth */
const SWAPS: Record<number, number[]> = { 5: [13.0], 6: [16.0], 16: [46.0] }; // Konda shots 5 (point), 6 (worried face), 16 (child cloth)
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
  morning: [0.2, 0.21, 0.33], fire: [0.24, 0.2, 0.33], smoke: [0.22, 0.21, 0.3], charred: [0.2, 0.2, 0.22], hope: [0.2, 0.21, 0.33],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "morning" || LNAME === "hope") {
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

// ---------------- water spray (hose, shot 13): a continuous arc on a 600 x 400 canvas ----------------
// Batch 3: the old spray was 46 separate dots in a line — it read as a dotted white string, and the
// droplets travelled canvas-left -> right, i.e. FROM the embers TOWARD the officer (reversed). The new
// spray is one THICK continuous jet: bright + thick at the nozzle (canvas right, at the officer's
// hands), arcing down-left onto the embers, with a splash burst where it hits.
const fxSpray = (p: Pen, t: number) => {
  const g = p.g;
  g.lineCap = "round";
  // main jet: nozzle (560, 200) arcing down-left to the impact (90, 300)
  // Round 2: the nozzle sits at the officer's hands and the impact at the embers (the old 175/320 put
  // the nozzle too high and the impact too low for the pulled-back S13 camera).
  const grad = g.createLinearGradient(560, 200, 90, 300);
  grad.addColorStop(0, "rgba(235,245,255,0.95)");
  grad.addColorStop(0.6, "rgba(190,225,255,0.85)");
  grad.addColorStop(1, "rgba(160,205,255,0.55)");
  // Batch 6: thicker jet (was 26/10 — a thin ribbon at 11 m) + more droplets + bigger splash,
  // so the spray reads as a powerful hose jet, not a white string. Card size unchanged (round 2
  // lesson: a bigger card floats the nozzle off the officer's hands).
  g.strokeStyle = grad; g.lineWidth = 38;
  g.beginPath(); g.moveTo(560, 200);
  g.bezierCurveTo(420, 210, 260, 240, 90, 300);
  g.stroke();
  // bright core, strongest at the nozzle
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 16;
  g.beginPath(); g.moveTo(560, 200);
  g.bezierCurveTo(420, 210, 260, 240, 90, 300);
  g.stroke();
  // a few droplets riding the arc (sparse, small, fading toward the impact)
  for (let i = 0; i < 22; i++) {
    const u = ((i * 0.618 + t * 0.9) % 1);
    const x = 560 - u * 470, y = 200 + 100 * u * u + 14 * Math.sin(i * 2.3) * u;
    g.fillStyle = `rgba(210,235,255,${(0.8 - u * 0.5).toFixed(2)})`;
    g.beginPath(); g.arc(x, y, 3 + 5 * (1 - u), 0, Math.PI * 2); g.fill();
  }
  // splash burst where the jet hits the embers (left end)
  for (let i = 0; i < 14; i++) {
    const a = Math.PI * (0.15 + 0.7 * ((i * 0.37 + t * 0.5) % 1));
    const r = 16 + 34 * ((i * 0.53 + t * 0.8) % 1);
    g.fillStyle = `rgba(220,240,255,${Math.max(0, 0.75 - r / 60).toFixed(2)})`;
    g.beginPath(); g.arc(90 + Math.cos(a) * r, 300 - Math.abs(Math.sin(a)) * r * 0.6, 3 + 3 * (1 - r / 40), 0, Math.PI * 2); g.fill();
  }
};

// ---------------- per-shot staging ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

/** shot 1 (second half): villager strolls by the wetland with a bucket — the opening shot now has a character, not just an empty field */
const wargaWetland = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, x = wetlandX(f), phase = q((((f - 20) / 18) + 0.86) % 1, 120); // +0.86 (round 12): f45 lands on phase 0.25 (max stroll stride + arm swing) instead of 0.39 (feet together — the still read as standing)
  const view = viewOf(cam, x, 7, 1, 0);
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { phase, expr: "neutral", mode: "stroll", blink: lidAt(t, 1), lift: 55, prop: "bucket" };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 0.9 * view.fs, prop: "bucket" }; // side view has no "stroll" mode — a slow march reads as a stroll
  out.places.push(person(cam, who, x, 0, 7, view, fo, so));
  blob(out, x, 0, 7);
};

/** shot 2: villager walks +x with a bucket (2 steps/s, 1.0 m steps, right foot then left foot) */
const wargaWalk = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, x = wargaX(f), phase = q(((f - 90) / 15) % 1, 120);
  const view = viewOf(cam, x, 2, 1, 0);
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), lift: 60, prop: "bucket" };
  const so: SideOpts = { phase, expr: "neutral", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 1.25 * view.fs, prop: "bucket" };
  out.places.push(person(cam, who, x, 0, 2, view, fo, so));
  blob(out, x, 0, 2);
};

/** shots 8/10/18: the same villager RUNS +x just ahead of the fire front, bucket in hand — the fire
 *  tracking shots now have a character + action, not just landscape. 3 steps/s, fleeing the wall. */
const runner = (cam: CamInfo, f: number, out: Stage, start: number, ahead: number, ph0 = 0) => {
  const t = f / FPS, x = fireFrontX(f) + ahead, phase = q((((f - start) / 10) + ph0) % 1, 120); // ph0 shifts the cycle so the mid-shot still catches a stride (front-march lift peaks at phase 0.25, feet together at 0/0.5)
  const view = viewOf(cam, x, 1.5, 1, 0);
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { phase, expr: "nervous", mode: "run", blink: lidAt(t, 1), lift: 100, prop: "bucket" }; // polish pass: "run" mode (high knee, 12 deg lean) + lift 100 (front lift = lift*1.25 = 125 at phase 0.25) — the old march + lift 70 read as walking with a bucket
  const so: SideOpts = { phase, expr: "nervous", mode: "run", blink: lidAt(t, 1), stomp: 1, stride: 1.5 * view.fs, prop: "bucket" };
  out.places.push(person(cam, who, x, 0, 1.5, view, fo, so));
  blob(out, x, 0, 1.5);
};

/** shots 9/12/17/25/30: a second villager stands at the burn edge facing BACK at the fire (-x), arm raised at the smoke.
 *  Front view + point (polish pass): the low S7 cameras see his front-left, so the side-view push pose never
 *  showed — the old raised arm + wave read as waving at the camera. Now the arm extends diagonally up-out
 *  toward the fire/smoke with a pointing finger. (This also improves S12/S17/S25/S30, same gesture.) */
const watcher = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, x = fireFrontX(f) + 2;
  const who: Who = { i: 5, o: WARGA_2, okey: "w2" };
  const fo: FrontOpts = { mode: "stand", expr: "nervous", blink: lidAt(t, 5), facing: -1, tilt: 4, point: 1 };
  out.places.push(person(cam, who, x, 0, 2, { side: false, mirror: false }, fo, {}));
  blob(out, x, 0, 2);
};

/** shot 5: villager stops and points at the flame; expression snaps neutral -> nervous at f390 */
const wargaPoint = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, expr: Expr = f < 390 ? "neutral" : "nervous";
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, 1, SWAPS[5]), facing: 1, tilt: 4 };
  const so: SideOpts = { mode: "push", pose: q(0.9, 40), expr, blink: lidAt(t, 1, SWAPS[5]) };
  // the flame is world +x = screen-LEFT from this camera, so the card is mirrored to point at it
  // handoff: shot 2 ends with him at x=-4 walking +x; during the cut he walked on toward the flame (now at (2,0,3))
  out.places.push(person(cam, who, 2, 0, 3, { side: true, mirror: true }, fo, so));
  blob(out, 2, 0, 3);
};

/** shot 6b: worried face close-up (front view, expression snap at f495) */
const wargaFace = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, expr: Expr = f < 495 ? "nervous" : "shock";
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { mode: "stand", expr, blink: lidAt(t, 1, SWAPS[6]), facing: 0, headTilt: -3 };
  out.places.push(person(cam, who, -2, 0, 2, { side: false, mirror: false }, fo, {}));
  blob(out, -2, 0, 2);
};

/** shots 15-16 and 27: mother + child at the stilt house (-32, 0, -8) */
/** project a world point onto a character's card, in 600x1000 design units (300 = centre, 975 = sole):
 *  used for the hand-hold target (shot 11) so both hands land on the SAME world point. */
const canvasTarget = (cam: CamInfo, px: number, pz: number, scale: number, mx: number, my: number, mz: number): [number, number] => {
  const right = (mx - px) * cam.right.x + (mz - pz) * cam.right.z;
  return [300 + right / (SU * scale), 975 - my / (SU * scale)];
};
const family = (cam: CamInfo, f: number, out: Stage, close: boolean) => {
  const t = f / FPS;
  const ibu: Who = { i: 2, o: IBU, okey: "ibu" };
  const anak: Who = { i: 3, o: ANAK, okey: "anak" };
  // mother + child stand on the GROUND in front of the left window (x -33.96, wall z -10.5):
  // the old (-32.2,0,-8.6) put them at ground level INSIDE the house footprint, hidden by the front wall.
  // mother: steady raised arm in shot 10 (reaching up to the window as the shutter closes), then reaching for the child's hand in shot 11
  // scale 1.15 (fix pass): the mother measured only 30% of frame height at the old camera — she must clear 40%
  // Batch 3: in shot 11 the mother HOLDS the child's hand — both reach for the same world point
  // (midpoint between them, 0.65 m up), projected onto each card so the hands meet on screen.
  const meet: [number, number, number] = [-33.6, 0.65, -11.15];
  const foIbu: FrontOpts = close
    ? { mode: "stand", expr: "nervous", blink: lidAt(t, 2), facing: 1, tilt: 3, hold: { side: -1, at: canvasTarget(cam, -33.9, -11.0, 1.15, ...meet) } }
    : { mode: "stand", expr: "nervous", blink: lidAt(t, 2), wave: q(0.9, 30), facing: 0 };
  out.places.push(person(cam, ibu, -33.9, 0, -11.0, { side: false, mirror: false }, foIbu, {}, 1.15));
  blob(out, -33.9, 0, -11.0, 1.15);
  // child: cloth over nose in both shots; raises the cloth at f1395 (shot 16)
  // stands close to the mother (round 4: 0.6 m apart, was 1.0 m — the S10b close-up cut them both off at the edges)
  const foAnak: FrontOpts = close
    ? { mode: "stand", expr: "nervous", blink: lidAt(t, 3, SWAPS[16]), facing: 0, headTilt: 4, hold: { side: 1, at: canvasTarget(cam, -33.3, -11.3, 1.0, ...meet) } }
    : { mode: "stand", expr: "nervous", blink: lidAt(t, 3), facing: 0 };
  out.places.push(person(cam, anak, -33.3, 0, -11.3, { side: false, mirror: false }, foAnak, {}, 1.0));
  blob(out, -33.3, 0, -11.3, 1.0);
};

/** shots 31-32: fire crew advances +x with hose and bucket */
// Round 2: the officer (z 2, behind warga1's z 1.2) was half-hidden behind warga1's head. Staggered in
// depth instead — the officer IN FRONT (z 1.2, closest to the south camera), warga1 behind-right
// (z 2.4), warga2 behind-right (z 3.0) — so no head overlaps the next.
const crew = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, x = crewX(f), phase = q(((f - 2744) / 15) % 1, 120);
  const view = viewOf(cam, x, 1.2, 1, 0);
  const petugas: Who = { i: 4, o: PETUGAS, okey: "pet" };
  const foP: FrontOpts = { phase, expr: "stern", mode: "march", blink: lidAt(t, 4), lift: 55, prop: "hose" };
  const soP: SideOpts = { phase, expr: "stern", mode: "march", blink: lidAt(t, 4), stomp: 1, stride: 1.25 * view.fs, prop: "hose" };
  out.places.push(person(cam, petugas, x, 0, 1.2, view, foP, soP));
  blob(out, x, 0, 1.2);
  const w1: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const view1 = viewOf(cam, x - 1.0, 2.4, 1, 0);
  out.places.push(person(cam, w1, x - 1.0, 0, 2.4, view1,
    { phase, expr: "stern", mode: "march", blink: lidAt(t, 1), lift: 55, prop: "bucket" },
    { phase, expr: "stern", mode: "march", blink: lidAt(t, 1), stomp: 1, stride: 1.25 * view1.fs, prop: "bucket" }));
  blob(out, x - 1.0, 0, 2.4);
  const w2: Who = { i: 5, o: WARGA_2, okey: "w2" };
  const view2 = viewOf(cam, x - 2.0, 3.0, 1, 0);
  out.places.push(person(cam, w2, x - 2.0, 0, 3.0, view2,
    { phase, expr: "stern", mode: "march", blink: lidAt(t, 5), lift: 55 },
    { phase, expr: "stern", mode: "march", blink: lidAt(t, 5), stomp: 1, stride: 1.25 * view2.fs }));
  blob(out, x - 2.0, 0, 3.0);
  // hose dragging on the ground behind the officer (flat fx, trails west from his feet)
  out.fx.push({ key: "hoseGround", cw: 400, ch: 120, draw: (p) => {
    const g = p.g;
    g.lineCap = "round"; g.strokeStyle = "#3A3A3A"; g.lineWidth = 16;
    g.beginPath(); g.moveTo(390, 60);
    g.bezierCurveTo(300, 30, 220, 95, 130, 55);
    g.bezierCurveTo(80, 35, 40, 75, 10, 60);
    g.stroke();
    g.strokeStyle = "#555555"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(390, 56);
    g.bezierCurveTo(300, 26, 220, 91, 130, 51);
    g.bezierCurveTo(80, 31, 40, 71, 10, 56);
    g.stroke();
  }, x: x - 2.0, y: 0.02, z: 1.5, w: 4.5, h: 1.3, flat: true, rot: 0.15 });
};

/** shots 33-34: officer sprays the hose at the ember line; warga 2 braces the hose */
const spray = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const petugas: Who = { i: 4, o: PETUGAS, okey: "pet" };
  out.places.push(person(cam, petugas, 28.5, 0, 2.5, { side: true, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 1, tilt: 8 },
    { mode: "push", pose: q(0.85, 40), expr: "stern", blink: lidAt(t, 4), prop: "hose" }));
  blob(out, 28.5, 0, 2.5);
  const w2: Who = { i: 5, o: WARGA_2, okey: "w2" };
  out.places.push(person(cam, w2, 27, 0, 3.8, { side: true, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 5), facing: 1, tilt: 6 },
    { mode: "push", pose: q(0.6, 40), expr: "stern", blink: lidAt(t, 5) }));
  blob(out, 27, 0, 3.8);
  // water arc from the nozzle toward the embers
  // Round 2: the card is 1.9 x 1.2 m (was 3.4 x 2.3) centred on the officer-hands -> embers midpoint
  // (30, 0.7, 3.25). The old 3.4 m card subtended 22° at the camera while the officer->embers line
  // only subtends 8°, so the nozzle floated 1.6 m north of the officer's hands and the impact fell
  // off-frame left; the jet read as a disconnected white ribbon.
  const u = q((t * 0.9) % 1, 30);
  out.fx.push({ key: `spray${u}`, cw: 600, ch: 400, draw: (p) => fxSpray(p, u), x: 30, y: 0.7, z: 3.25, w: 1.9, h: 1.2, soft: true });
};

/** shot 3: villager stops and looks around at the green forest. Dynamic pose: body leaning,
 *  head turned to his left, right arm half-raised (shading his eyes / gesturing at the trees).
 *  (Batch 1 fix: the old front-stand pose was stiff and read as facing the camera.) */
const villagerLookAround = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 1, look: 1, tilt: 6, wave: 0.55 };
  out.places.push(person(cam, who, -4, 0, 2, { side: false, mirror: false }, fo, {}));
  blob(out, -4, 0, 2);
};

/** shot 4: villager looks up at the sky. Dynamic pose: body leaning, head cocked, right arm
 *  raised toward the sky. (Batch 1 fix: the old pose faced the camera level, so the "looks up"
 *  beat did not read; the raised arm + tilted head sell it. Polish pass: headTilt 13 + lookUp 1 —
 *  the eyes open and shift up and the brows rise, so the beat reads from the FACE alone, not only
 *  from the arm and the camera tilt; the neutral "lid" eyes read as level in front view.) */
const villagerLookUp = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { mode: "stand", expr: "neutral", blink: lidAt(t, 1), facing: 0, tilt: 6, headTilt: 13, wave: 0.9, lookUp: 1 };
  out.places.push(person(cam, who, -4, 0, 2, { side: false, mirror: false }, fo, {}));
  blob(out, -4, 0, 2);
};

/** shot 21: villager kneels at the water's edge (low water beat).
 *  Batch 4: shot 21 had NO staging at all (same bug as batch 1 shots 3-4 and batch 2 shot 11)
 *  — the river shot would have shown an empty bank. Front "sit" mode reads as kneeling low
 *  (torso bottom at sole - 0.2*HH, ~0.95 m tall); head bowed (headTilt -8) at the low water.
 *  Staged at (-12, 0, 6.8), on the riverB look axis, ~2 m from the puddle rim (water starts
 *  z 8.8 at x -12), 27% of frame height at f1882, no tree on the head ray. */
const villagerKneel = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { mode: "sit", expr: "nervous", blink: lidAt(t, 1), facing: 0, tilt: 12, headTilt: -14 };
  out.places.push(person(cam, who, -12, 0, 6.8, { side: false, mirror: false }, fo, {}));
  blob(out, -12, 0, 6.8);
};

/** shot 22: villager stands still, faces camera (the question beat) */
const villagerStand = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const who: Who = { i: 1, o: WARGA_1, okey: "w1" };
  const fo: FrontOpts = { mode: "stand", expr: "nervous", blink: lidAt(t, 1), facing: 0, headTilt: -3 };
  out.places.push(person(cam, who, -2, 0, 2, { side: false, mirror: false }, fo, {}));
  blob(out, -2, 0, 2);
};

/** shot 35: officer inspects charred ground; villager points at the burn (no hose, no spray fx) */
// Batch 6 fix: w2 was at (27,0,4) — from the inspect cameras he sits 36 deg off-axis (nx 3.57),
// completely out of frame, so the "villager points" half of the beat never showed. Moved to
// (31.5,0,4.5), east-north of the officer toward the burn: in frame at nx 0.45, 27% height,
// behind the officer (further from the camera), pointing east at the burn (raycheck6b).
const inspector = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const petugas: Who = { i: 4, o: PETUGAS, okey: "pet" };
  out.places.push(person(cam, petugas, 30, 0, 3, { side: true, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 1, tilt: 8 },
    { mode: "push", pose: q(0.85, 40), expr: "stern", blink: lidAt(t, 4) }));
  blob(out, 30, 0, 3);
  const w2: Who = { i: 5, o: WARGA_2, okey: "w2" };
  out.places.push(person(cam, w2, 31.5, 0, 4.5, { side: true, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 5), facing: 1, tilt: 6 },
    { mode: "push", pose: q(0.9, 40), expr: "stern", blink: lidAt(t, 5) }));
  blob(out, 31.5, 0, 4.5);
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 1 && f >= 20) wargaWetland(cam, f, out);
  if (id === 2) wargaWalk(cam, f, out);
  if (id === 3) villagerLookAround(cam, f, out);
  if (id === 4) villagerLookUp(cam, f, out);
  if (id === 5) wargaPoint(cam, f, out);
  if (id === 6 && f >= 495) wargaFace(cam, f, out);
  if (id === 8) runner(cam, f, out, 610, 3, 0.95); // ph0 0.95: f663 lands on phase 0.25 (max stride) instead of 0.5 (feet together)
  if (id === 9) watcher(cam, f, out);
  if (id === 10) runner(cam, f, out, 810, 1, 0.75); // ph0 0.75: f855 lands on phase 0.25 (max stride)
  if (id === 11) runner(cam, f, out, 900, 3, 0.75); // batch 2: shot 11 had NO staging (same bug as batch 1 shots 3-4); ph0 0.75: f945 lands on phase 0.25 (max stride)
  if (id === 12) watcher(cam, f, out);
  if (id === 15) family(cam, f, out, false);
  if (id === 16) family(cam, f, out, true);
  if (id === 17) watcher(cam, f, out);
  if (id === 18) runner(cam, f, out, 1530, 1, 0.25); // ph0 0.25: f1580 lands on phase 0.25 (max stride). Batch 3: ahead was 6 — ray math proved the runner at fireFrontX+6 (x 69) sits 0.5 m EAST of the lowFront camera (x 68.5), i.e. behind the camera (nx -28, depth 0.6 m): invisible. ahead=1 reads 44% at nx -0.32, depth 4.2 m.
  if (id === 21) villagerKneel(cam, f, out);
  if (id === 22) villagerStand(cam, f, out);
  if (id === 25) watcher(cam, f, out);
  if (id === 27) family(cam, f, out, false);
  if (id === 30) watcher(cam, f, out);
  if (id === 31) crew(cam, f, out);
  if (id === 32) crew(cam, f, out);
  if (id === 33) spray(cam, f, out);
  if (id === 34) spray(cam, f, out);
  if (id === 35) inspector(cam, f, out);
  return out;
};
export { LIGHTS };
