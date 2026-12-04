// Borobudur cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Engine copied from the Keumalahayati project; staging is new for Borobudur, 825-1991.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, SAMARATUNGGA, MPU_SINDOK, PEMBANGUN_1, PEMBANGUN_2, PEMAHAT,
  SEJARAWAN_1, SEJARAWAN_2, RAFFLES, CORNELIS, PEKERJA, PETUGAS, WARGA_1, IBU,
  MENTERI_1, PRAJURIT_JAWA, PEJABAT,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow, fxPuff,
} from "./toon";
import { FPS, SHOTS, marchX9, treeFall19, clamp01 } from "./story";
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
  day: [0.25, 0.23, 0.2], mist: [0.2, 0.22, 0.22], dusk: [0.22, 0.2, 0.3], dust: [0.26, 0.22, 0.17], ash: [0.22, 0.22, 0.22],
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
const SAMARATUNGGA_WHO: Who = { i: 4, o: SAMARATUNGGA, okey: "samaratungga" };
const MPU_SINDOK_WHO: Who = { i: 5, o: MPU_SINDOK, okey: "mpusindok" };
const PEMBANGUN_1_WHO: Who = { i: 6, o: PEMBANGUN_1, okey: "pembangun1" };
const PEMBANGUN_2_WHO: Who = { i: 7, o: PEMBANGUN_2, okey: "pembangun2" };
const PEMAHAT_WHO: Who = { i: 8, o: PEMAHAT, okey: "pemahat" };
const SEJARAWAN_1_WHO: Who = { i: 9, o: SEJARAWAN_1, okey: "sejarawan1" };
const SEJARAWAN_2_WHO: Who = { i: 10, o: SEJARAWAN_2, okey: "sejarawan2" };
const RAFFLES_WHO: Who = { i: 11, o: RAFFLES, okey: "raffles" };
const CORNELIS_WHO: Who = { i: 12, o: CORNELIS, okey: "cornelis" };
// Workers / restorers / visitors reuse the locked outfits (CHARACTER_BIBLE):
// PEKERJA (orange jacket, cap), PETUGAS (helmet, orange-red), WARGA_1 (blue +
// straw cap, stout), IBU (green + purple dress), MENTERI_1/2 (teal/brown +
// udeng), PRAJURIT_JAWA (brown + helm), PEJABAT (purple + udeng).
const pekerja = (i: number): Who => ({ i, o: PEKERJA, okey: "pekerja" });
const petugas = (i: number): Who => ({ i, o: PETUGAS, okey: "petugas" });
const warga = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });

/** a character walks along (dx, dz) (2 steps/s, right foot then left foot). mode "run" = the charge:
 *  constant 12 deg forward lean + high knee lift (toon.ts bodySide), so a single still
 *  reads as running, not strolling. walkX/walkZ are the +x / +z special cases. */
const walkDir = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, dx: number, dz: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") => {
  const t = f / FPS, phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, dx, dz);
  const f2: FrontOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), lift: 60, ...fo };
  const s2: SideOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, f2, s2, scale));
  blob(out, x, 0, z, scale);
};
const walkX = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") =>
  walkDir(cam, f, out, who, x, z, startF, 1, 0, fo, scale, mode);

/** a hammer strike phase, quantised to 5 steps so the pool does not redraw every frame. */
const hammerAt = (t: number, ph = 0) => Math.round((0.5 + 0.5 * Math.sin(t * 6 + ph)) * 4) / 4;
/** a chopping wave, quantised to 5 steps. */
const chopAt = (t: number, ph = 0) => Math.round((0.5 + 0.4 * Math.sin(t * 5 + ph)) * 4) / 4;

/** shot 4: the builders carve (VO03: "Dibangun abad kesembilan, masa Wangsa
 *  Syailendra"). Two builders at the south face of terrace 1 (z 8), hammers
 *  striking in turn, facing the camera (the Davis cheat: they lean toward the
 *  wall behind them, hammers raised). Camera axis x 2; the builders at x 1.4
 *  and 2.45 sit +-0.6/0.45 off axis, inside the 2.25 m visible width at z 9.5.
 *  FIX ROUND 1: the right builder was at 2.7 (head at x 90.6%, body cut by the
 *  right frame edge); he moves to 2.45. A dust puff (fxPuff, phase quantised
 *  to the hammer strike) hangs at the wall base between them. */
const carve4 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PEMBANGUN_1_WHO, 1.4, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, 1.4, 0, 9.5);
  out.places.push(person(cam, PEMBANGUN_2_WHO, 2.45, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 6, headTilt: 4, prop: ["hammer", hammerAt(t, 2.1)] }, { mode: "stand" }));
  blob(out, 2.45, 0, 9.8);
  const ph4 = hammerAt(t, 0);
  out.fx.push({ key: `puff|carve4|${ph4}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, ph4), x: 2, y: 0.9, z: 8.7, w: 0.9, h: 0.9 });
};

/** shot 5: the temple rises (VO03: "selesai sekitar tahun 825"). King
 *  Samaratungga at (0, 0, 9), scale 1.12, points up at the rising temple
 *  (point 1, lookUp 0.7); two builders stand at (+-0.7, 0, 9.5), hammers in
 *  hand, looking up. Medium shot (proj check 2026-12-04: a wide from z 16 put
 *  the king below the frame entirely); the temple wall looms behind them. */
const rising5 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, SAMARATUNGGA_WHO, 0, 0, 9, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -6, lookUp: 0.7, point: 1 }, { mode: "stand" }, 1.12));
  blob(out, 0, 0, 9, 1.12);
  out.places.push(person(cam, PEMBANGUN_1_WHO, -0.7, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 2, headTilt: -4, lookUp: 0.6, prop: ["hammer", 0.5] }, { mode: "stand" }));
  blob(out, -0.7, 0, 9.5);
  out.places.push(person(cam, PEMBANGUN_2_WHO, 0.7, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 2, headTilt: -4, lookUp: 0.6, prop: ["hammer", 0.5] }, { mode: "stand" }));
  blob(out, 0.7, 0, 9.5);
};

/** shot 6: the relief close-up (VO04: "Isinya 2.672 panel relief"). The carver
 *  at (0, 0, 9.5) leans into the relief wall, hammer striking; the second
 *  builder at (0.7, 0, 9.8) works beside him. Camera axis x 0.1 at z 9.5;
 *  visible width 2.36 m, both fit. FIX ROUND 1: carver tilt 10 -> 14 (leans
 *  into the wall, reads as carving, not standing). The second builder STAYS
 *  at 0.7: moving him to 0.85 pushed his body edge to x 105.4% (out of
 *  frame, proj check); the arm separation comes from the carver's lean, not
 *  from widening the pair. A dust puff hangs at the strike point. */
const relief6 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PEMAHAT_WHO, 0, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 8), facing: 0, tilt: 14, headTilt: 8, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, 0, 0, 9.5);
  out.places.push(person(cam, PEMBANGUN_2_WHO, 0.7, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 7), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 2.1)] }, { mode: "stand" }));
  blob(out, 0.7, 0, 9.8);
  const ph6 = hammerAt(t, 0);
  out.fx.push({ key: `puff|relief6|${ph6}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, ph6), x: 0.3, y: 0.9, z: 8.7, w: 0.8, h: 0.8 });
};

/** shot 9: the procession leaves (VO07: "Sekitar abad kesepuluh, pusat kerajaan
 *  pindah ke Jawa Timur"). Mpu Sindok leads east along the clearing at z 10,
 *  0.05 m/f (1.5 m/s); a minister and a guard follow. Their x is
 *  marchX9(f) (story.ts), the same formula the tracking camera uses, so
 *  camera and staging can never drift apart. FIX ROUND 1: the old spacing
 *  (minister -0.7, guard -0.35 at z 11) stacked all three (heads at x
 *  22%/32%/50%, bodies overlapping, the guard covering Sindok's face). Now
 *  minister -1.0, guard -1.9, ALL at z 10 (a nearer guard is bigger and
 *  covers the king); at the still (f855) the lead is at x -2.85 with the
 *  followers at -3.85 and -4.75. Dust puffs at their feet (world.ts banner
 *  + this fx), the red banner is a world.ts prop following marchX9. */
const procession9 = (cam: CamInfo, f: number, out: Stage) => {
  const x = marchX9(f);
  walkX(cam, f, out, MPU_SINDOK_WHO, x, 10, 792, { expr: "stern" }, 1.12, "march");
  walkX(cam, f, out, warga(21, MENTERI_1, "menteri21"), x - 1.0, 10, 792, { expr: "neutral" }, 1.00, "march");
  walkX(cam, f, out, warga(22, PRAJURIT_JAWA, "prajurit22"), x - 1.9, 10, 792, { expr: "neutral" }, 1.00, "march");
  const dp = Math.round(((f - 792) / 126) * 4) / 4;
  out.fx.push({ key: `puff|march9|${dp}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, dp), x: x - 1.0, y: 0.35, z: 10, w: 1.2, h: 0.8 });
};

/** shot 10: Mpu Sindok close-up (VO08: "Mpu Sindok pindah ibu kota tahun 928").
 *  Sindok keeps marching east (marchX9 continues across the shot boundary);
 *  one minister follows at x - 0.7. Camera tracks at z 14, fov 54: visible
 *  width 2.3 m, both fit. */
const sindok10 = (cam: CamInfo, f: number, out: Stage) => {
  const x = marchX9(f);
  walkX(cam, f, out, MPU_SINDOK_WHO, x, 10, 792, { expr: "stern" }, 1.12, "march");
  walkX(cam, f, out, warga(24, MENTERI_1, "menteri24"), x - 0.7, 10, 792, { expr: "neutral" }, 1.00, "march");
};

/** shot 13: the debate (VO10: "Sejarawan sampai hari ini masih memperdebatkan
 *  alasan pastinya"). Two historians in the clearing at (0.5, 0, 10): the first
 *  holds his scroll (prop "form"), the second points at the temple (point 1).
 *  Camera axis x 0.5; visible width 2.63 m at z 10, both fit. */
const debate13 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, SEJARAWAN_1_WHO, -0.3, 0, 10, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 9), facing: 0, tilt: 4, headTilt: -2, prop: "form" }, { mode: "stand" }));
  blob(out, -0.3, 0, 10);
  out.places.push(person(cam, SEJARAWAN_2_WHO, 1.3, 0, 10.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 10), facing: 0, tilt: 4, headTilt: -2, point: 1 }, { mode: "stand" }));
  blob(out, 1.3, 0, 10.5);
};

/** shot 18: Raffles and Cornelius (VO13: "Raffles mengirim insinyur Cornelius").
 *  Raffles at (0.5, 0, 12) points at the map; Cornelius at (2.0, 0, 12) holds
 *  it (hold down-right, the Davis journal cheat); a worker clears brush at
 *  (2.7, 0, 12.5). BATCH 2 FIX: the old spread (Raffles 0.8, worker 2.3) put
 *  the worker's head right edge at 99.2% and his head overlapped Cornelius's
 *  by ~7%; the group is spread to 0.5 / 2.0 / 2.7 with the camera pulled back
 *  (story.ts rafflesA/B z 19, fov 56). Camera axis x 1.5 at z 12; visible
 *  width ~4.2 m, all fit with margins. */
const raffles18 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, RAFFLES_WHO, 0.5, 0, 12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 11), facing: 0, tilt: 2, headTilt: -2, point: 1 }, { mode: "stand" }));
  blob(out, 0.5, 0, 12);
  out.places.push(person(cam, CORNELIS_WHO, 2.0, 0, 12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 12), facing: 0, tilt: 8, headTilt: 6, hold: { side: 1, at: [420, 650] } }, { mode: "stand" }));
  blob(out, 2.0, 0, 12);
  out.places.push(person(cam, pekerja(31), 2.6, 0, 12.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 31), facing: 0, tilt: 6, wave: 0.4 }, { mode: "stand" }));
  blob(out, 2.6, 0, 12.5);
};

/** shot 19: the felling (VO14: "Dua ratus pekerja menebang pohon 45 hari").
 *  Four workers chop at the two trees (world.ts, at (+-1.9, 0, 11), falling
 *  sideways per treeFall19). The workers at x -1.5..1.5, z 12-12.5, wave
 *  oscillating as chopping. Camera at z 20, fov 60: visible width ~5.4 m.
 *  BATCH 3 FIX: dust puffs at the base of each falling tree (fxPuff,
 *  quantised by treeFall19): the STORYBOARD + FRAMES_BATCH3 expect "dust"
 *  in this still but the staging had no dust fx. [FIX ROUND 4: trees moved
 *  z 12 -> 11, dust follows them to z 11.] */
const felling19 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const spots: [number, number, number, number][] = [
    [32, -1.5, 12.5, 0],
    [33, -0.5, 12, 1.7],
    [34, 0.5, 12.5, 3.4],
    [35, 1.5, 12, 5.1],
  ];
  for (const [i, x, z, ph] of spots) {
    out.places.push(person(cam, pekerja(i), x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 8, wave: chopAt(t, ph) }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
  const dp19 = Math.round(treeFall19(f) * 4) / 4;
  for (const tx of [-1.9, 1.9]) {
    out.fx.push({ key: `puff|fell19|${tx > 0 ? "e" : "w"}|${dp19}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, dp19), x: tx, y: 0.35, z: 11, w: 1.2, h: 0.8 });
  }
};

/** shot 20: the restoration scaffolding (VO15: "UNESCO memugarnya besar-besaran").
 *  Two restorers stand ON the bamboo platform (y 2.8, the platform top in
 *  world.ts) at (+-0.7, 2.8, 9), hammers in hand; one works on the ground at
 *  (0, 0, 10.5). The platform restorers' blobs sit at y 2.8, on the planks.
 *  Camera axis x 0; visible width 2.87 m at z 9, all fit. */
const scaffold20 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  for (const [i, x] of [[36, -0.7], [37, 0.7]] as const) {
    out.places.push(person(cam, petugas(i), x, 2.8, 9, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, i)] }, { mode: "stand" }));
    blob(out, x, 2.8, 9);
  }
  out.places.push(person(cam, petugas(38), 0, 0, 10.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 38), facing: 0, tilt: 6, prop: ["hammer", hammerAt(t, 1)] }, { mode: "stand" }));
  blob(out, 0, 0, 10.5);
};

/** shot 21: stones reset (VO15: "1973 sampai 1983"). Two restorers at the wall
 *  (-0.5 / 0.4, 0, 9.5-9.8), hammers tapping; a worker at (1.2, 0, 9.5)
 *  guides the stone. Camera axis x 0.3 at z 9.5; visible width 2.74 m. */
const reset21 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, petugas(39), -0.5, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 39), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, -0.5, 0, 9.5);
  out.places.push(person(cam, petugas(40), 0.4, 0, 9.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 40), facing: 0, tilt: 8, headTilt: 6, prop: ["hammer", hammerAt(t, 2.1)] }, { mode: "stand" }));
  blob(out, 0.4, 0, 9.8);
  out.places.push(person(cam, pekerja(41), 1.2, 0, 9.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 41), facing: 0, tilt: 6, wave: 0.3 }, { mode: "stand" }));
  blob(out, 1.2, 0, 9.5);
};

/** shot 22: the plaque (VO16: "Tahun 1991, Borobudur resmi jadi"). The standing
 *  plaque slab (world.ts, at (2.5, 0, 11.5)) between the restorer (1.5, 0, 12)
 *  and the official (3.5, 0, 12). Camera axis x 2.5; visible width ~3.2 m
 *  at z 12, all fit. BATCH 3 FIX: the old positions (plaque z 6, characters
 *  z 6.5) sat INSIDE terrace 1, so the plaque and the characters' legs were
 *  hidden behind the terrace face; the group moves south into the clearing.
 *  The old camera also cut both heads at the frame edges (head centres 9.9%/
 *  89.9%, edges -2.0%/101.9%); the camera moves back with the group so the
 *  head edges read 5.4%/94.5% on the still. */
const plaque22 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, petugas(42), 1.5, 0, 12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 42), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }));
  blob(out, 1.5, 0, 12);
  out.places.push(person(cam, warga(43, PEJABAT, "pejabat43"), 3.5, 0, 12, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 43), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }));
  blob(out, 3.5, 0, 12);
};

/** shot 23: the restored temple (VO16: "Situs Warisan Dunia"). Two visitors at
 *  the temple base (+-0.9, 0, 9), looking up (lookUp 0.7). Wide shot, so they
 *  read as scale figures (head ~62%, feet ~77%, 15% tall, exempt from the 40%
 *  rule). Camera at z 18, fov 64. */
const visitors23 = (cam: CamInfo, f: number, out: Stage, z = 9) => {
  const t = f / FPS;
  out.places.push(person(cam, warga(44, WARGA_1, "warga44"), -0.9, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 44), facing: 0, tilt: 2, headTilt: -6, lookUp: 0.7 }, { mode: "stand" }));
  blob(out, -0.9, 0, z);
  out.places.push(person(cam, warga(45, IBU, "ibu45"), 0.9, 0, z, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 45), facing: 0, tilt: 2, headTilt: -6, lookUp: 0.7 }, { mode: "stand" }));
  blob(out, 0.9, 0, z);
};

/** everything with a face in shot `id` at frame f (27 shots; the temple-only,
 *  forest, reveal, statues, empty, ash, vines, time-pass, payoff and end-card
 *  shots have no characters). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 4) carve4(cam, f, out);
  if (id === 5) rising5(cam, f, out);
  if (id === 6) relief6(cam, f, out);
  if (id === 9) procession9(cam, f, out);
  if (id === 10) sindok10(cam, f, out);
  if (id === 13) debate13(cam, f, out);
  if (id === 18) raffles18(cam, f, out);
  if (id === 19) felling19(cam, f, out);
  if (id === 20) scaffold20(cam, f, out);
  if (id === 21) reset21(cam, f, out);
  if (id === 22) plaque22(cam, f, out);
  if (id === 23) visitors23(cam, f, out, 9);
  if (id === 26) visitors23(cam, f, out, 9.5);
  return out;
};
export { LIGHTS };
