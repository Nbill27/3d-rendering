// Majapahit cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, WIJAYA, GAJAHMADA, HAYAMWURUK, WIKRAMA, WIRABHUMI, RADENPATAH, TRENGGANA,
  PRAJURIT_BARAT, PRAJURIT_TIMUR, PRAJURIT_DEMAK, PEJABAT,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow,
} from "./toon";
import { FPS, SHOTS, SHIP_A, clamp01 } from "./story";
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

// CHARACTER_BIBLE.md: no two main characters share colour + headgear + prop.
// i = blink seed (unique per character on screen at once); okey = pool key,
// unique per distinct outfit (two outfits sharing an okey would collide).
const WIJAYA_WHO: Who = { i: 4, o: WIJAYA, okey: "wijaya" };
const GAJAHMADA_WHO: Who = { i: 5, o: GAJAHMADA, okey: "gajahmada" };
const HAYAMWURUK_WHO: Who = { i: 6, o: HAYAMWURUK, okey: "hayamwuruk" };
const WIKRAMA_WHO: Who = { i: 7, o: WIKRAMA, okey: "wikrama" };
const WIRABHUMI_WHO: Who = { i: 8, o: WIRABHUMI, okey: "wirabhumi" };
const RADENPATAH_WHO: Who = { i: 9, o: RADENPATAH, okey: "radenpatah" };
const TRENGGANA_WHO: Who = { i: 10, o: TRENGGANA, okey: "trenggana" };

/** a character walks +x (2 steps/s, right foot then left foot). mode "run" = the charge:
 *  constant 12 deg forward lean + high knee lift (toon.ts bodySide), so a single still
 *  reads as running, not strolling. */
const walkX = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") => {
  const t = f / FPS, phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, 1, 0);
  const f2: FrontOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), lift: 60, ...fo };
  const s2: SideOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, f2, s2, scale));
  blob(out, x, 0, z, scale);
};

/** walkX turned north: a character walks +z (2 steps/s) toward the Daha gate.
 *  Same grammar as walkX, but the view direction is (0, 1) so the side view
 *  faces the walk direction (shot 19: Trenggana's charge on the fort). */
const walkZ = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") => {
  const t = f / FPS, phase = q(((f - startF) / 15) % 1, 120);
  const view = viewOf(cam, x, z, 0, 1);
  const f2: FrontOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), lift: 60, ...fo };
  const s2: SideOpts = { phase, expr: "neutral", mode, blink: lidAt(t, who.i), stomp: 1, stride: 1.25 * view.fs };
  out.places.push(person(cam, who, x, 0, z, view, f2, s2, scale));
  blob(out, x, 0, z, scale);
};

/** shot 3: Raden Wijaya at the Hutan Tarik forest edge (VO02: "Majapahit berdiri
 *  1293, didirikan Raden Wijaya"). He stands alone at (-24.3, 0, -22.5) in the Tarik
 *  cluster, in profile facing north toward the palace, stern, still: the
 *  founding is the beat, so he does NOT walk. The SideOpts mode is explicit
 *  ("stand") - the batch-3 lesson: an empty side opts defaults to "march" and
 *  the legs would splay. Scale 1.00 (the Bible: Wijaya is the slim founder). */
const wijayaTarik3 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // FIX fix-round-2 iteration 2 (still check): the big "1293" text still
  // crossed his left shin. He moves ~1 m screen-LEFT (east + south, so his
  // distance from the forest camera stays ~4.3 m and his size is unchanged):
  // his screen span clears the centred text with room to spare.
  out.places.push(person(cam, WIJAYA_WHO, -24.3, 0, -22.5, viewOf(cam, -24.3, -22.5, 0, 1),
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -4 }, { mode: "stand" }, 1.00));
  blob(out, -24.3, 0, -22.5, 1.00);
};

/** shot 5: the peak - Hayam Wuruk + Gajah Mada on the terrace in front of the
 *  throne (VO03: "Puncaknya saat Hayam Wuruk dan Gajah Mada"). The king (crimson
 *  + gold crown, scale 1.05) stands west, the patih (plum robe + tall udeng +
 *  grey beard, scale 1.12, the biggest figure in the video) stands east, the
 *  throne rises between them behind. A TWO-SHOT: no guards in this shot.
 *  FIX fix-round-2 iteration 2 (still check): the first low-hero framing cut
 *  both leads at the frame edges and the guards were fully out of frame (the
 *  portrait frame is too narrow for four abreast at ~40% height). The leads
 *  stand at x +-0.9 so the close kingC/D camera (z 9.2, fov 56) frames them
 *  fully at ~40% of frame height, flanking the throne.
 *  All frontal, stern: the peak of the kingdom, at rest. */
const kingPeak5 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, HAYAMWURUK_WHO, -0.9, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 6), facing: 0, tilt: 2, headTilt: -2 }, {}, 1.05));
  blob(out, -0.9, 1.2, 13.8, 1.05);
  out.places.push(person(cam, GAJAHMADA_WHO, 0.9, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 5), facing: 0, tilt: 3, headTilt: -2 }, {}, 1.12));
  blob(out, 0.9, 1.2, 13.8, 1.12);
};

/** shot 6: Gajah Mada raises his keris (VO03: "dengan Sumpah Palapa menyatukan
 *  Nusantara"). FIX fix-round-2 (wowo): the old staging put him on the terrace
 *  against the flat brick wall, the same shot as Singhasari shot 10 (Meng Chi
 *  close-up). He now stands AT THE GATE (0, 0, 8), keris held high (swordUp,
 *  so the blade reads as a raised strike, not a wave): behind him are the
 *  split-gate pillars, the arched double door, the gold finial and the dusk
 *  sky. The oath camera (story.ts oathC/D) puts him at ~55% of frame height. */
const oath6 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, GAJAHMADA_WHO, 0, 0, 8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 5), facing: 0, tilt: 2, headTilt: -4, swordUp: 0.9 }, {}, 1.12));
  blob(out, 0, 0, 8, 1.12);
};

/** shot 7: old Gajah Mada bows his head (VO04: "Gajah Mada wafat tahun 1364").
 *  Same terrace, same figure, but bowed: body tilt 10 + head tilt 14 + the
 *  "pained" face. The bow, not a costume change, tells the death. */
const gajahmadaBows7 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, GAJAHMADA_WHO, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "pained", blink: lidAt(t, 5), facing: 0, tilt: 10, headTilt: 14 }, {}, 1.12));
  blob(out, 0, 1.2, 13.8, 1.12);
};

/** shot 8: Hayam Wuruk bows before the empty throne (VO04: "lalu Hayam Wuruk
 *  menyusul tahun 1389"). He stands west of the throne (x -1.4), facing EAST
 *  toward it, head bowed: the empty throne (centre, gold rail + red cushion)
 *  reads empty beside him. x -1.4, not -2.2: at -2.2 he was cut at the frame
 *  edge by the throneA/B camera (fov 44, v1 still), only a sliver of red
 *  visible; at -1.4 he stands fully in frame beside the throne. */
const hayamBows8 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, HAYAMWURUK_WHO, -1.4, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "pained", blink: lidAt(t, 6), facing: 1, tilt: 8, headTilt: 12 }, {}, 1.05));
  blob(out, -1.4, 1.2, 13.8, 1.05);
};

/** shot 10: three officials argue in the palace yard (VO05: "Tidak ada pengganti
 *  yang sekuat mereka"). Same PEJABAT base (purple jacket + brown udeng), but
 *  three JACKET colours so no two read as twins: purple (as-is), teal-blue,
 *  brown. Each gestures differently: wave, point, listening head-tilt.
 *  Distinct okeys per jacket (the pool keys on okey, so a shared okey would
 *  collide the three drawings). */
const officials10 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const three: [number, Outfit, string, number, number, FrontOpts][] = [
    [20, PEJABAT, "pejabat1", -1.8, 6, { wave: 0.5 }],
    [21, { ...PEJABAT, jacket: "#3A5A6A" }, "pejabat2", 0, 6.5, { point: 0.8 }],
    [22, { ...PEJABAT, jacket: "#6A4A2A" }, "pejabat3", 1.8, 6, { headTilt: -6 }],
  ];
  for (const [i, o, okey, x, z, gesture] of three) {
    out.places.push(person(cam, { i, o, okey }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2, ...gesture }, {}));
    blob(out, x, 0, z);
  }
};

/** shot 12: the two kings face off (VO06: "Perang Paregreg, 1404 sampai 1406,
 *  barat melawan timur"). Wikramawardhana FRAME-LEFT (west camp, deep blue +
 *  gold crown, scale 1.10) faces west toward Wirabhumi; Wirabhumi FRAME-RIGHT
 *  (east camp, dark red + short udeng + silver sash, scale 1.08) faces east.
 *  FRAME-left = world +x here: the battle camera looks north (+z), so world
 *  -x reads frame-right. v1 staged Wikrama at world -1.5 and he came out
 *  frame-RIGHT, blue on the right, opposite the map (shot 11: blue west on
 *  the left) and opposite the storyboard ("jangan dibalik"). Fixed: west king
 *  at world +1.5, east king at world -1.5. Swords raised with the clash
 *  rhythm - FRONT view, because the sword only draws in bodyFront. The
 *  blue/red split must read at a glance: this is the shot wowo's "bedain
 *  tampilan" rule is judged on.
 *  FIX batch-2 fix round (parent score 7): each king was only ~20% of frame
 *  height at z 8 with the shared battleA/B camera. The kings now stand at
 *  z 5.5, x +/-1.7 (closer to the shot-12-only battle12A/B camera, ~12 m
 *  off), so each fills ~26%; the gate + banners stay behind them. Sides
 *  UNCHANGED: west (blue) at world +x = frame-LEFT, east (red) at world
 *  -x = frame-RIGHT. */
const faceOff12 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const clash = 0.5 + 0.5 * Math.sin(t * 4);
  out.places.push(person(cam, WIKRAMA_WHO, 1.7, 0, 5.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 7), facing: -1, tilt: 10, swordUp: clash * 0.9 }, {}, 1.10));
  blob(out, 1.7, 0, 5.5, 1.10);
  out.places.push(person(cam, WIRABHUMI_WHO, -1.7, 0, 5.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 8), facing: 1, tilt: 12, swordUp: (1 - clash) * 0.9 }, {}, 1.08));
  blob(out, -1.7, 0, 5.5, 1.08);
};

/** shot 13: the battle at the gate (VO07: "Majapahit menang, tapi luka dalam").
 *  Two kings lead their own colours: Wikrama (blue) west flank, Wirabhumi
 *  (red) east flank, three soldiers a side between them. West (blue + gold
 *  sash) braces (tilt 10), east (red + silver sash) leans into the charge
 *  (tilt 12); the clash rhythm makes the swords rise and fall. Same
 *  differentiation as shot 12, now as an army: no soldier may wear the other
 *  side's colour. Same frame convention as shot 12 (camera looks north,
 *  frame-left = world +x): west camp at world +x, east camp at world -x.
 *  FIX batch 3 (self-QA, v1 scored 7): the line stood at the gate (z 7-9.5),
 *  ~18 m from the camera, so the figures filled only ~15% and the orange
 *  walkway below them was ~45% empty. The line now stands 4 m further south
 *  (z 3-5.5), ~13 m from the camera, so the figures fill ~20% and the
 *  foreground shrinks; the gate + throne + banners stay behind them. */
const paregregBattle13 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const clash = 0.5 + 0.5 * Math.sin(t * 4);
  out.places.push(person(cam, WIKRAMA_WHO, 3.5, 0, 4, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 7), facing: -1, tilt: 12, swordUp: 0.9 }, {}, 1.10));
  blob(out, 3.5, 0, 4, 1.10);
  for (const [i, x, z] of [[40, 4.5, 5.5], [41, 2, 5], [42, 1, 3]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_BARAT, okey: `barat${i}` }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: -1, tilt: 10, swordUp: clash * 0.9 }, {}));
    blob(out, x, 0, z);
  }
  out.places.push(person(cam, WIRABHUMI_WHO, -3.5, 0, 4, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 8), facing: 1, tilt: 12, swordUp: 0.9 }, {}, 1.08));
  blob(out, -3.5, 0, 4, 1.08);
  for (const [i, x, z] of [[50, -4.5, 5.5], [51, -2, 5], [52, -1, 3]] as const) {
    out.places.push(person(cam, { i, o: PRAJURIT_TIMUR, okey: `timur${i}` }, x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 1, tilt: 12, swordUp: (1 - clash) * 0.9 }, {}));
    blob(out, x, 0, z);
  }
};

/** shot 15: the Demak port (VO08: "Sementara itu di pesisir, Demak bangkit").
 *  Two Demak soldiers (white tunic + white kopiah + green sash) stand on the
 *  deck of the nearest jung (ship A, deck top y 1.6 + ship base 0.05 = 1.65),
 *  facing east toward the beach they guard; two more walk the sand (walkX,
 *  0.6 m/s) so the port reads alive, not posed. Their positions on the deck
 *  are computed from SHIP_A (story.ts) + fixed local offsets along the keel
 *  (+5.5/+3, between main mast and bow), rotated by the ship yaw, so they
 *  stay on the deck wherever the ship moves. The ships bob ±5 cm, so the
 *  static deck height never visibly floats or sinks at this distance.
 *  Side opts carry mode "stand" too (batch-3 lesson: an empty side opts
 *  defaults to "march" and the legs would splay). */
const demakPort15 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const cos = Math.cos(SHIP_A.yaw), sin = Math.sin(SHIP_A.yaw);
  for (const [i, dx] of [[60, 5.5], [61, 3]] as const) {
    const x = SHIP_A.x + dx * cos, z = SHIP_A.z - dx * sin;
    out.places.push(person(cam, { i, o: PRAJURIT_DEMAK, okey: `deck${i}` }, x, 1.65, z, viewOf(cam, x, z, 1, 0),
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 1, tilt: 2 }, { mode: "stand" }));
  }
  const bx = -48 + (f - 1110) * 0.02;
  walkX(cam, f, out, { i: 62, o: PRAJURIT_DEMAK, okey: "beach62" }, bx, -5, 1110, { expr: "neutral" });
  walkX(cam, f, out, { i: 63, o: PRAJURIT_DEMAK, okey: "beach63" }, bx - 1.5, -6.5, 1111, { expr: "neutral" });
};

/** shot 16: close-up Raden Patah (VO08: "Didirikan Raden Patah, putra raja
 *  Majapahit sendiri"). White long robe + white sorban with the green band,
 *  NO weapon, no moustache: the only unarmed main character, the only white
 *  figure in the video. Frontal, still, the sea behind him. The patah camera
 *  (story.ts patahA/B) puts him at ~45% of frame height. */
const patahClose16 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, RADENPATAH_WHO, -45, 0, -12, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 9), facing: 0, tilt: 2, headTilt: -4 }, {}, 1.00));
  blob(out, -45, 0, -12, 1.00);
};

/** shot 19: Sultan Trenggana + Demak troops charge the Daha fort (VO10:
 *  "Tahun 1527, Demak di bawah Sultan Trenggana menaklukkan Daha"). The wedge
 *  runs NORTH (+z, walkZ) up the gate axis (x 45.5) from z 28 to z 36 over the
 *  shot (2.7 m/s, mode "run"): Trenggana (dark green + dark green sorban with
 *  the gold band, scale 1.08) leads, two files behind him. At the still
 *  (f1485) he stands 8 m south of the gate, the towers looming behind him.
 *  The files stay clear of the towers (west tower x 37.5..42.5, east tower
 *  x 47.5..52.5, both z 34.5..39.5): file 2 at x 44/47 (inside the gate
 *  gap), file 3 at x 43.5/47.5, all south of z 34.5 until the final frames.
 *  FIX batch 4 (self-QA, v1 scored 6): the wedge was 7 m wide (file 3 at
 *  x 42/49), so from any camera close enough for Trenggana to read, the
 *  outer troops fell outside the narrow 9:16 frame and were cropped at both
 *  edges. The wedge is now a tight V (file 2 ±1.5 m, file 3 ±2 m off the
 *  axis), so the closer shot-19 camera frames all five with margin. */
const dahaCharge19 = (cam: CamInfo, f: number, out: Stage) => {
  const tz = 28 + (f - 1440) * 0.09;
  // FIX batch 4 (self-QA, v2 still): Trenggana's walk phase was 0 at the still
  // frame (startF 1440: (1485-1440)/15 % 1 = 0, feet together), so the lead
  // read as standing still while his troops strode. startF 1441 gives phase
  // 0.93 at f1485, the same mid-stride phase as the file-2 troops.
  walkZ(cam, f, out, TRENGGANA_WHO, 45.5, tz, 1441, { expr: "stern" }, 1.08, "run");
  walkZ(cam, f, out, { i: 30, o: PRAJURIT_DEMAK, okey: "demak30" }, 44, tz - 1.5, 1441, { expr: "stern" }, 1, "run");
  walkZ(cam, f, out, { i: 31, o: PRAJURIT_DEMAK, okey: "demak31" }, 47, tz - 1.5, 1441, { expr: "stern" }, 1, "run");
  walkZ(cam, f, out, { i: 32, o: PRAJURIT_DEMAK, okey: "demak32" }, 43.5, tz - 3, 1442, { expr: "stern" }, 1, "run");
  walkZ(cam, f, out, { i: 33, o: PRAJURIT_DEMAK, okey: "demak33" }, 47.5, tz - 3, 1442, { expr: "stern" }, 1, "run");
};

/** everything with a face in shot `id` at frame f (22 shots; the map shots
 *  1, 4, 11, 14, 17 and the empty shots 2, 9, 18, 20, 21, 22 have no characters). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 3) wijayaTarik3(cam, f, out);
  if (id === 5) kingPeak5(cam, f, out);
  if (id === 6) oath6(cam, f, out);
  if (id === 7) gajahmadaBows7(cam, f, out);
  if (id === 8) hayamBows8(cam, f, out);
  if (id === 10) officials10(cam, f, out);
  if (id === 12) faceOff12(cam, f, out);
  if (id === 13) paregregBattle13(cam, f, out);
  if (id === 15) demakPort15(cam, f, out);
  if (id === 16) patahClose16(cam, f, out);
  if (id === 19) dahaCharge19(cam, f, out);
  return out;
};
export { LIGHTS };
