// Candi Sukuh cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Engine copied from the Borobudur project; staging is new for Candi Sukuh, 1437.
// FRAME TABLE LOCKED 2026-12-06 (2190 f, VO terukur faster-whisper).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, PENAMBANG_IJEN, TURIS_IJEN,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow, fxPuff,
} from "./toon";
import { FPS, SHOTS, clamp01, minerZ } from "./story";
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
let LNAME: Phase = "night";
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
  night: [0.16, 0.17, 0.26], dawn: [0.5, 0.46, 0.42],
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
const PENAMBANG_WHO: Who = { i: 4, o: PENAMBANG_IJEN, okey: "penambang_ijen" };
const TURIS_WHO: Who = { i: 5, o: TURIS_IJEN, okey: "turis_ijen" };

/** a hammer strike phase, quantised to 5 steps so the pool does not redraw every frame. */
const hammerAt = (t: number, ph = 0) => Math.round((0.5 + 0.5 * Math.sin(t * 6 + ph)) * 4) / 4;

/** shot 10: the miner at work (SEG10: "Di bawah api biru itu, penambang sudah
 *  bekerja jauh sebelum turis datang"). The miner at (-6, 0, 6.5) breaks yellow
 *  sulfur slabs at (-5, 0, 6) with his hammer, facing the camera; the blue fire
 *  field glows behind-left. Camera axis x -5.2 at z 6.5; the miner sits -0.8
 *  off axis, inside the visible width. A dust puff (fxPuff, phase quantised
 *  to the hammer strike) hangs at the strike point. NO tourist in this shot
 *  (director constraint: tourists appear only in S12). */
const minerWork10 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // RICKSTYLE: Ricks characters stand still in one pose per scene; the
  // action reads through the hammer arm + expression, not a big body lean.
  // Tilt cut back (14 -> 7, headTilt 12 -> 6) so the miner stands like a
  // Ricks figure: upright, pale head, flat block clothes, hammer doing
  // the work.
  out.places.push(person(cam, PENAMBANG_WHO, -6, 0, 6.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 7, headTilt: 6, look: 0.4, prop: ["hammer", hammerAt(t, 0)] }, { mode: "stand" }));
  blob(out, -6, 0, 6.5);
  const ph10 = hammerAt(t, 0);
  out.fx.push({ key: `puff|miner10|${ph10}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, ph10), x: -6.0, y: 0.9, z: 6.2, w: 0.9, h: 0.9 });
};

/** shot 11: the carry (SEG11: "Mereka memikul belerang 70 sampai 90 kilo, naik
 *  3 kilometer ke Paltuding"). The miner walks south on the Paltuding path
 *  (z 12.3 -> 16.7 over the shot, story.ts minerZ), side view, mirror: false
 *  so he faces screen-right: from this camera (x -6 looking east) south
 *  (+z, his travel direction) is screen-RIGHT, and the side march in
 *  toon.ts is drawn facing screen-right. WALKFIX 2026-12-07: mirror was
 *  true, so he faced screen-left while travelling screen-right and read
 *  as walking backwards (wowo spotted it in the v2 video). A shoulder
 *  pole (pikulan bahu, side prop "yoke" in toon.ts) across his shoulders
 *  with two big woven sulfur baskets hanging front and back, leaning
 *  forward under the load (side march lean is automatic, 1-7 deg). The
 *  camera is a static wide frame (story.ts, FIX 8: no more tracking)
 *  that he walks across. Walk phase from distance: one full step cycle
 *  per 0.8 m. */
const minerCarry11 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const z = minerZ(f);
  const phase = ((z - 10) / 0.8) % 1;
  // RICKSTYLE: the walk stays (it is the shot), but the lean is cut back
  // (pose 0.6 -> 0.35, stride 1.15 -> 1.05): a Ricks figure walks upright
  // with a pained face, the baskets carry the weight, not a big body bend.
  // FIX 8: prop "yoke" (shoulder pole, two big baskets) replaces "basket".
  out.places.push(person(cam, PENAMBANG_WHO, 0, 0, z, { side: true, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4) },
    { mode: "march", phase, expr: "pained", blink: lidAt(t, 4), prop: "yoke", pose: 0.35, stride: 1.05 }));
  blob(out, 0, 0, z);
};

/** shot 12: the end card (SEG12: "Jadi, kalau kamu ke Ijen, kamu lihat api
 *  biru, atau kamu lihat kerja keras mereka dulu?"). Tourist (-0.9, 0, 34) +
 *  miner (0.9, 0, 34) at the south rim, dawn light. The tourist points toward
 *  the fire (point 1, screen-left = the crater); the miner stands with his
 *  baskets on the ground beside him (world.ts shot-12 prop). Camera 4 m away,
 *  fov 52: both read ~47% of frame height. */
const rimEnd12 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  // RICKSTYLE: both figures stand still like Ricks end-card figures;
  // only the pointing arm and the turned heads do the talking.
  // Tourist tilt 4 -> 2, headTilt -6 -> -3; miner tilt 6 -> 3, headTilt 5 -> 3.
  out.places.push(person(cam, TURIS_WHO, -0.6, 0, 34, { side: false, mirror: false },
    { mode: "stand", expr: "smile", blink: lidAt(t, 5), facing: 0, tilt: 2, headTilt: -3, lookUp: 0.5, point: 1 }, { mode: "stand" }));
  blob(out, -0.6, 0, 34);
  out.places.push(person(cam, PENAMBANG_WHO, 0.6, 0, 34, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 3, headTilt: 3 }, { mode: "stand" }));
  blob(out, 0.6, 0, 34);
};

/** everything with a face in shot `id` at frame f (12 shots; the fire-only,
 *  crater-wide, lake and end-card shots without characters have none).
 *  S2 has no characters in phase 1 (the rim silhouettes in the director plan
 *  were cut: the rim is empty in the S2 still; tourists appear only in S12). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 10) minerWork10(cam, f, out);
  if (id === 11) minerCarry11(cam, f, out);
  if (id === 12) rimEnd12(cam, f, out);
  return out;
};
