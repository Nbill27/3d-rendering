// Candi Sukuh cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Engine copied from the Borobudur project; staging is new for Candi Sukuh, 1437.
// FRAME TABLE LOCKED 2026-12-06 (2190 f, VO terukur faster-whisper).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, ARKEOLOG_1, ARKEOLOG_2, RIFLEMAN,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow,
} from "./toon";
import { FPS, SHOTS, clamp01, birdZ, featherY, featherX } from "./story";
import { drawBirdSide, drawBirdFront, drawBirdFace, drawFeather, drawBinoculars, drawRedListBook, BirdPose, BirdExpr } from "./bird";
import { Phase } from "./lights";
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
let LNAME: Phase = "dawn";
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
  dawn: [0.5, 0.46, 0.42], day: [0.42, 0.4, 0.38], dusk: [0.38, 0.3, 0.3], grey: [0.4, 0.4, 0.42],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  // All three phases have a sun (day el 55, mist el 40, dusk el 22), so the long
  // shadow draws in every phase; its length follows the sun elevation.
  const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
  const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
    w: 0.72 * sc, h, flat: true, rot });
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- per-shot staging ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

// CHARACTER_BIBLE.md: no two main characters share colour + headgear + prop.
// i = blink seed (unique per character on screen at once); okey = pool key,
// unique per distinct outfit (two outfits sharing an okey would collide).
// Researchers: ARKEOLOG_1 (khaki field kit, widebrim hat, notebook) and
// ARKEOLOG_2 (olive khaki, widebrim hat, pointing). Hunter: RIFLEMAN
// (dark green jacket, shako, rifle) as a distant dusk silhouette.
const RES1_WHO: Who = { i: 6, o: ARKEOLOG_1, okey: "arkeolog_1" };
const RES2_WHO: Who = { i: 7, o: ARKEOLOG_2, okey: "arkeolog_2" };
const HUNTER_WHO: Who = { i: 8, o: RIFLEMAN, okey: "rifleman" };

// The bird is staged at scale 1.0 (Ricks oversized billboard: the BODY
// geometry is 600 x 1000 units at SU 0.00216, so scale 1 is a 2.16 m tall
// billboard; the bird drawing fills 85-90 percent of the canvas height,
// about 1.9 m on screen). The bird never stands next to a human in any
// shot, so there is no visible scale clash. Bird canvas 1200 x 2000, k 2
// (design space 600 x 1000, like the human cast).
const BIRD_SIZE: [number, number, number] = [1200, 2000, 2];
const birdPlace = (x: number, y: number, z: number, key: string, draw: (p: Pen) => void, scale = 1): Place => ({
  key, x, y, z, scale, draw, size: BIRD_SIZE,
});

// S01 f0-100 hook wide: bird side view, stand, head up, at the marsh anchor
// (0, 0, birdZ(f)). S03/S06/S07 use the same anchor. Ricks fix item 7:
// the bird snaps mid-shot from "alert" (head up, eye open) to "down"
// (head dips, eye half-lids) at the shot's still frame, so the start-vs-mid
// pair shows a visible expression change instead of one frozen drawing.
const birdStand = (f: number, out: Stage, pose: BirdPose, expr: BirdExpr = "alert") => {
  const z = birdZ(f);
  out.places.push(birdPlace(0, 0, z, `BIRD|side|${pose}|${expr}`, (p) => drawBirdSide(p, pose, expr)));
  blob(out, 0, 0, z);
};

// S02 f101-211 face close-up: dedicated face canvas, head top y ~60 and
// chin y ~540 in design space (about 48 percent of canvas height, about
// 55 percent of frame height through the S02 camera). Blinks via lidAt.
// Ricks fix item 7: the face snaps mid-shot (f156) from "alert" to "down",
// the head lowering onto the red list book.
const birdFace = (f: number, out: Stage) => {
  const t = f / FPS, z = birdZ(f);
  const blink = lidAt(t, 1);
  const expr: BirdExpr = f < 156 ? "alert" : "down";
  out.places.push(birdPlace(0, 0, z, `BIRD|face|${blink}|${expr}`, (p) => drawBirdFace(p, blink, expr)));
  // S02 only: the RED LIST BOOK at the lower right, below the head and clear
  // of the subtitle word (story.ts beat: "red list book prop at frame edge").
  // Centre (0.48, 0.70, -0.2), w 0.26, h 0.37: through the S02 camera (pos
  // (0.1, 1.0, 3.6), look (-0.05, 1.4, 0), fov 38) that projects to about
  // 78-96 percent of frame width and 71-85 percent of frame height, fully in
  // frame and clear of the head (head right edge ~89 percent width at mid
  // height, chin ~69 percent height). Fix1 2026-12-07: the old placement
  // (0.42, 1.0, -0.2) sat at 75-98 percent width, directly behind the dark
  // foreground reed band that ate the right quarter of the frame, so the book
  // was invisible in the batch 0 still.
  out.fx.push({ key: "redlist|book", cw: 280, ch: 400, draw: (p) => drawRedListBook(p),
    x: 0.48, y: 0.70, z: -0.2, w: 0.26, h: 0.37 });
};

// S04 f288-362: bird turns to camera, front view, empty sky behind.
const birdFront = (f: number, out: Stage) => {
  const z = birdZ(f);
  out.places.push(birdPlace(0, 0, z, "BIRD|front", (p) => drawBirdFront(p)));
  blob(out, 0, 0, z);
};

// S05 f363-442 wading: side view, wade pose (one leg lifted); the anchor
// already carries birdZ(f), which steps the bird 0.6 m forward over the shot.
// Ricks fix item 7: the head dips mid-shot (f402) to look at the water.
const birdWade = (f: number, out: Stage) => {
  const z = birdZ(f);
  const expr: BirdExpr = f < 402 ? "alert" : "down";
  out.places.push(birdPlace(0, 0, z, `BIRD|side|wade|${expr}`, (p) => drawBirdSide(p, "wade", expr)));
  blob(out, 0, 0, z);
};

// S09 f720-850 researchers in the boat at (12, 0, 6): one scans with
// binoculars (two dark barrels overlaid on the front-view face), the other
// points toward the marsh. Front view, both face the camera. Ricks fix
// item 7: a gesture snap at the mid-shot still frame f785: researcher 1
// lowers the binoculars, researcher 2 raises his arm and points, looking up.
// Fix round 2: researcher 2 passes point: undefined (not 0) before the
// snap, because toon.ts draws a raised arm whenever point is defined,
// so point: 0 left the arm raised in both states and the snap never read.
// Now the arm hangs before f785 and raises at the snap, and the pool key
// (which includes point via fkey) changes, so the figure re-renders.
const researchersBoat = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const snap = f >= 785;
  const bino = person(cam, RES1_WHO, 11.4, 0, 6.3, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 2, look: 0.3 }, { mode: "stand" });
  const origDraw = bino.draw;
  bino.key = `BINO|${snap ? "down" : "up"}|${bino.key}`;
  bino.draw = (p) => { origDraw(p); if (!snap) drawBinoculars(p); };
  out.places.push(bino);
  blob(out, 11.4, 0, 6.3);
  out.places.push(person(cam, RES2_WHO, 12.6, 0, 5.7, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 2, point: snap ? 1 : undefined, lookUp: snap ? 1 : 0 }, { mode: "stand" }));
  blob(out, 12.6, 0, 5.7);
};

// S10 f851-930 searchers walking through the reeds at (10, 0, 2): front
// march, opposite step phases so the two walks are not in sync; the second
// carries field notes (front prop "form"). Ricks fix item 7: the march is
// REAL now: phase advances with f (one full walk cycle per 80 frames),
// instead of the old fixed constants 0 and 0.5 that left two static
// billboards. The pool re-renders the figure each frame as phase moves.
const searchersReeds = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const ph = ((f - 851) / 80) % 1;
  out.places.push(person(cam, RES1_WHO, 9.3, 0, 2.1, { side: false, mirror: false },
    { mode: "march", phase: ph, expr: "neutral", blink: lidAt(t, 6), facing: 0 }, { mode: "stand" }));
  blob(out, 9.3, 0, 2.1);
  out.places.push(person(cam, RES2_WHO, 10.7, 0, 1.9, { side: false, mirror: false },
    { mode: "march", phase: (ph + 0.5) % 1, expr: "neutral", blink: lidAt(t, 7), facing: 0, prop: "form" }, { mode: "stand" }));
  blob(out, 10.7, 0, 1.9);
};

// S15 f1259-1347 hunter at (22, 0, -18): distant dark figure at dusk,
// RIFLEMAN outfit with rifle, small scale, standing still.
const hunterDusk = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, HUNTER_WHO, 22, 0, -18, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 8), facing: 0, tilt: 2 }, { mode: "stand" }, 0.9));
  blob(out, 22, 0, -18, 0.9);
};

// S17 f1421-1548: the lone feather falling over the cracked earth, swaying
// side to side (featherX / featherY from story.ts, z -1). Fix2 2026-12-07:
// at 0.35 m and ~10 m from the camera the feather was a 1% white speck
// (batch 1 QA S17 6.5). Now 0.75 m, so it reads as a feather mid-fall (~8%
// of frame height). Ricks fix item 5: 1.2 m now (the feather is the
// emotional payoff of the last two shots and must read at a glance).
const featherFall = (f: number, out: Stage) => {
  const u = (f - 1421) / 128;
  out.fx.push({ key: "feather", cw: 300, ch: 300, draw: (p) => drawFeather(p),
    x: featherX(f), y: featherY(f), z: -1, w: 1.2, h: 1.2, rot: 0.4 * Math.sin(u * Math.PI * 2) });
};

// S18 f1549-1641: the feather resting on the water at (0, 0.05, -2), laid
// flat on the surface, drifting slowly (rotation fixed per shot). Fix2:
// at 0.35 m and a grazing camera angle it was a speck (batch 1 QA S18 6.5);
// now 0.6 m, and the S18 camera looks down at it (story.ts featherSky).
// Ricks fix item 5: 1.0 m now.
const featherRest = (f: number, out: Stage) => {
  void f;
  out.fx.push({ key: "feather", cw: 300, ch: 300, draw: (p) => drawFeather(p),
    x: 0, y: 0.05, z: -2, w: 1.0, h: 1.0, flat: true, rot: 0.6 });
};

/** everything with a face in shot `id` at frame f (19 shots; the shots
 *  without characters have none: S08 museum drawer, S11 empty nest, S12
 *  marsh edge, S13 tambak, S14 farmland, S16 PUNAH document, S19 end card).
 *  Bird anchor is (0, 0, birdZ(f)) in the marsh for S01-S07. */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  // Ricks fix item 7: S01 head dips at f50, S03 head turns back to front
  // at f250 (the old "look" pose was one static drawing for the whole
  // shot), S06 head dips at f482.
  if (id === 1) birdStand(f, out, "stand", f < 50 ? "alert" : "down");
  if (id === 2) birdFace(f, out);
  if (id === 3) birdStand(f, out, f < 250 ? "look" : "stand");
  if (id === 4) birdFront(f, out);
  if (id === 5) birdWade(f, out);
  if (id === 6) birdStand(f, out, "stand", f < 482 ? "alert" : "down");
  if (id === 7) birdStand(f, out, "crouch");
  // Fix2 2026-12-07: the drawer feather plane read as a glowing white bar
  // (batch 1 QA S08 6.5). A proper feather, flat on the pull box next to
  // the tag (pull top y 0.25, so the feather sits at y 0.27).
  if (id === 8) {
    out.fx.push({ key: "feather", cw: 300, ch: 300, draw: (p) => drawFeather(p),
      x: -24.7, y: 0.27, z: 12.75, w: 0.4, h: 0.4, flat: true, rot: 0.5 });
  }
  if (id === 9) researchersBoat(cam, f, out);
  if (id === 10) searchersReeds(cam, f, out);
  // Fix2 2026-12-07: the nest feather plane read as a white bar (batch 1
  // QA S11 7.0). A proper feather, flat on the mud beside the nest.
  if (id === 11) {
    out.fx.push({ key: "feather", cw: 300, ch: 300, draw: (p) => drawFeather(p),
      x: -7.3, y: 0.08, z: -3.4, w: 0.45, h: 0.45, flat: true, rot: 0.6 });
  }
  if (id === 15) hunterDusk(cam, f, out);
  if (id === 17) featherFall(f, out);
  if (id === 18) featherRest(f, out);
  return out;
};
