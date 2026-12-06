// Candi Sukuh cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Engine copied from the Borobudur project; staging is new for Candi Sukuh, 1437.
// FRAME TABLE LOCKED 2026-12-06 (2190 f, VO terukur faster-whisper).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, PEMBANGUN_SUKUH_1, PEMBANGUN_SUKUH_2, PEMAHAT_SUKUH,
  ARKEOLOG_1, ARKEOLOG_2, BANGSAWAN_KEDIRI_1, BANGSAWAN_KEDIRI_2, WARGA_1, IBU,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow, fxPuff,
} from "./toon";
import { FPS, SHOTS, clamp01 } from "./story";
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
  day: [0.25, 0.23, 0.2], mist: [0.2, 0.22, 0.22], dusk: [0.22, 0.2, 0.3], dust: [0.26, 0.22, 0.17],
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
const PEMBANGUN_SUKUH_1_WHO: Who = { i: 4, o: PEMBANGUN_SUKUH_1, okey: "pembangun_sukuh1" };
const PEMBANGUN_SUKUH_2_WHO: Who = { i: 5, o: PEMBANGUN_SUKUH_2, okey: "pembangun_sukuh2" };
const PEMAHAT_SUKUH_WHO: Who = { i: 6, o: PEMAHAT_SUKUH, okey: "pemahat_sukuh" };
const ARKEOLOG_1_WHO: Who = { i: 7, o: ARKEOLOG_1, okey: "arkeolog1" };
const ARKEOLOG_2_WHO: Who = { i: 8, o: ARKEOLOG_2, okey: "arkeolog2" };
const BANGSAWAN_KEDIRI_1_WHO: Who = { i: 9, o: BANGSAWAN_KEDIRI_1, okey: "kediri1" };
const BANGSAWAN_KEDIRI_2_WHO: Who = { i: 10, o: BANGSAWAN_KEDIRI_2, okey: "kediri2" };
// Visitors reuse the locked outfits (CHARACTER_BIBLE):
// WARGA_1 (blue + straw cap, stout), IBU (green + purple dress).
const warga = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });

/** a hammer strike phase, quantised to 5 steps so the pool does not redraw every frame. */
const hammerAt = (t: number, ph = 0) => Math.round((0.5 + 0.5 * Math.sin(t * 6 + ph)) * 4) / 4;

/** shot 4: the builders carve (SEG03: "Namanya Candi Sukuh"). Two builders at
 *  the pyramid base (z 9.5-9.8), hammers striking in turn, facing the camera
 *  (the Davis cheat: they lean toward the wall behind them, hammers raised).
 *  Camera axis x 1.5; the builders at x 1 and 1.9 sit -0.5 / +0.4 off axis,
 *  inside the visible width at z 9.5. The second builder is at 1.9 (not 2):
 *  at 2.0 his head right edge left the frame by f411 (verified by
 *  proj_candisukuh.py). A dust puff (fxPuff, phase quantised to the hammer
 *  strike) hangs at the wall base between them. */
const carve4 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PEMBANGUN_SUKUH_1_WHO, 1, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, 1, 0, 9.5);
  out.places.push(person(cam, PEMBANGUN_SUKUH_2_WHO, 1.9, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 5), facing: 0, tilt: 6, headTilt: 4, prop: ["hammer", hammerAt(t, 2.1)] }, { mode: "stand" }));
  blob(out, 1.9, 0, 9.8);
  const ph4 = hammerAt(t, 0);
  out.fx.push({ key: `puff|carve4|${ph4}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, ph4), x: 1.5, y: 0.9, z: 8.7, w: 0.9, h: 0.9 });
};

/** shot 5: the builders wide (SEG03: "dibangun saat Majapahit menghitung hari
 *  menuju runtuh"). The same two builders at work, staged near the centre
 *  (the wide camera axis is x 0, so the S4 positions at x 1/2 would push the
 *  second builder out of frame); the pyramid rises behind them. A dust puff
 *  hangs at the wall base. */
const buildersWide5 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PEMBANGUN_SUKUH_1_WHO, -0.6, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, -0.6, 0, 9.5);
  out.places.push(person(cam, PEMBANGUN_SUKUH_2_WHO, 0.6, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 5), facing: 0, tilt: 6, headTilt: 4, prop: ["hammer", hammerAt(t, 2.1)] }, { mode: "stand" }));
  blob(out, 0.6, 0, 9.8);
  const ph5 = hammerAt(t, 0);
  out.fx.push({ key: `puff|builders5|${ph5}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, ph5), x: 0, y: 0.9, z: 8.7, w: 0.9, h: 0.9 });
};

/** shot 6: the contrast (SEG04: "Bayangkan, di zaman ketika candi lain
 *  menjulang megah"). The builder at (0, 0, 9) and the carver at (0.7, 0, 9.5)
 *  look up at the short pyramid against the towering Lawu (lookUp 0.7).
 *  Medium shot; the pyramid wall looms behind them. */
const contrast6 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PEMBANGUN_SUKUH_1_WHO, 0, 0, 9, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -6, lookUp: 0.7, prop: ["hammer", 0.5] }, { mode: "stand" }));
  blob(out, 0, 0, 9);
  out.places.push(person(cam, PEMAHAT_SUKUH_WHO, 0.7, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 2, headTilt: -4, lookUp: 0.6, prop: ["hammer", 0.5] }, { mode: "stand" }));
  blob(out, 0.7, 0, 9.5);
};

/** shot 7: the rough-stone close-up (SEG04: "orang malah membangun piramida
 *  pendek dari batu kasar"). The carver at (0, 0, 9.5) leans into the stone
 *  wall, hammer striking; the second builder at (0.6, 0, 9.8) works beside
 *  him. Camera axis x 0.5 at z 9.5; visible width 2.4 m, both fit. The carver
 *  leans with tilt 14 (the Borobudur S6 pattern). The second builder is at
 *  0.6 (not 0.7): at 0.7 his head + body right edges left the frame by f665
 *  and f708 (verified by proj_candisukuh.py). A dust puff hangs at the
 *  strike point. */
const stoneClose7 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PEMAHAT_SUKUH_WHO, 0, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 14, headTilt: 8, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, 0, 0, 9.5);
  out.places.push(person(cam, PEMBANGUN_SUKUH_2_WHO, 0.6, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 5), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 2.1)] }, { mode: "stand" }));
  blob(out, 0.6, 0, 9.8);
  const ph7 = hammerAt(t, 0);
  out.fx.push({ key: `puff|stone7|${ph7}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, ph7), x: 0.3, y: 0.9, z: 8.7, w: 0.8, h: 0.8 });
};

/** shot 14: the debate (SEG08: "Para arkeolog menduga pembangunnya bukan
 *  keraton"). Two archaeologists in the clearing at (+-0.6, 0, 10): the first
 *  holds his notebook (prop "form"), the second points at the pyramid
 *  (point 1). Camera axis x 0.5; visible width ~2.9 m at z 10, both fit.
 *  Rule (ao): the "form" prop is drawn through a front:true arm chain, so
 *  ARKEOLOG_1 gets prop "form" with NO point (the point branch would replace
 *  the prop arm); the form draws in the front-arm prop pass of bodyFront. */
const debate14 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, ARKEOLOG_1_WHO, -0.6, 0, 10, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 4, headTilt: -2, prop: "form" }, { mode: "stand" }));
  blob(out, -0.6, 0, 10);
  out.places.push(person(cam, ARKEOLOG_2_WHO, 0.6, 0, 10, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 8), facing: 0, tilt: 4, headTilt: -2, point: 1 }, { mode: "stand" }));
  blob(out, 0.6, 0, 10);
};

/** shot 15: the Kediri nobles (SEG08: "tapi kubu oposisi dari bangsawan Kediri
 *  yang melawan Majapahit"). The first noble at (-0.6, 0, 9.5), stout, kris at
 *  his side (sword: true, scale 1.08); the second at (0.6, 0, 9.5) points
 *  (point 1). Dust puffs at their feet. Camera axis x 0; visible width ~2.9 m
 *  at z 9.5, both fit. */
const kediri15 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, BANGSAWAN_KEDIRI_1_WHO, -0.6, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 9), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }, 1.08));
  blob(out, -0.6, 0, 9.5, 1.08);
  out.places.push(person(cam, BANGSAWAN_KEDIRI_2_WHO, 0.6, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 10), facing: 0, tilt: 2, headTilt: -2, point: 1 }, { mode: "stand" }));
  blob(out, 0.6, 0, 9.5);
  const dp15 = Math.round(((f - 1375) / 115) * 4) / 4;
  out.fx.push({ key: `puff|kediri15|${dp15}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, dp15), x: 0, y: 0.35, z: 9.5, w: 1.2, h: 0.8 });
};

/** shots 20-21: the dusk visitors (SEG11). Two visitors at the pyramid base,
 *  looking up (lookUp 0.7). Wide shot, so they read as scale figures (head
 *  ~62%, feet ~77%, 15% tall, exempt from the 40% rule). Camera at z 18,
 *  fov 64 (S20) / 60 (S21). */
const visitors = (cam: CamInfo, f: number, out: Stage, z = 9) => {
  const t = f / FPS;
  out.places.push(person(cam, warga(11, WARGA_1, "warga11"), -0.9, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 11), facing: 0, tilt: 2, headTilt: -6, lookUp: 0.7 }, { mode: "stand" }));
  blob(out, -0.9, 0, z);
  out.places.push(person(cam, warga(12, IBU, "ibu12"), 0.9, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 12), facing: 0, tilt: 2, headTilt: -6, lookUp: 0.7 }, { mode: "stand" }));
  blob(out, 0.9, 0, z);
};

/** everything with a face in shot `id` at frame f (22 shots; the pyramid-only,
 *  form, Lawu, gate, monster, terrace, lingga, museum, punden, payoff and
 *  end-card shots have no characters). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 4) carve4(cam, f, out);
  if (id === 5) buildersWide5(cam, f, out);
  if (id === 6) contrast6(cam, f, out);
  if (id === 7) stoneClose7(cam, f, out);
  if (id === 14) debate14(cam, f, out);
  if (id === 15) kediri15(cam, f, out);
  if (id === 20) visitors(cam, f, out, 9);
  if (id === 21) visitors(cam, f, out, 9.5);
  return out;
};
export { LIGHTS };
