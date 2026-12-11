// NAGARAKRETAGAMA cast as lit flat sprites in the 3D world.
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// 19-shot board (story.ts, split S11 2026-12-11): the cast is the PEOPLE of the story
// (Prapanca, Brandes, Artha, KNIL, Penjaga Puri, Raja Majapahit,
// Pustakawan Perpusnas). No dead bodies are ever staged; S04 shows the
// blast and the fleeing guard only, no blood, no bodies, motion only.
// Anti-kaku (wowo 2026-12-07 12:42): people are living characters, not rigid
// cutouts. Marching uses a real walk cycle (drawPerson walk, phase from
// story.ts walkPhase, quantized to 4 pool-cached drawings per cycle),
// running uses a faster cycle (20 frames), writing uses a 2-step hand
// bob, standing people breathe (a slow scale pulse). Poses vary per shot:
// write, run, carry, stand, march, lift.
import * as THREE from "three";
import { Pen, fxContact, fxShadow } from "./toon";
import { SHOTS, clamp01, charSlots, breathe, shotAt } from "./story";
import { drawPerson } from "./people";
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "fly"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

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

const CONTACT: Record<Phase, [number, number, number]> = {
  dawn: [0.5, 0.46, 0.42], day: [0.42, 0.4, 0.38], dusk: [0.38, 0.3, 0.3], grey: [0.4, 0.4, 0.42],
};
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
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

// People are staged at scale 1.0 (Ricks oversized billboard: the BODY
// geometry is 600 x 1000 units at SU 0.00216, so scale 1 is a 2.16 m tall
// billboard; the drawing fills ~85 percent of the canvas height, about
// 1.85 m on screen). Person canvas 1200 x 2000, k 2 (design space
// 600 x 1000, like the Trulek bird).
const PERSON_SIZE: [number, number, number] = [1200, 2000, 2];
const personPlace = (x: number, y: number, z: number, key: string, draw: (p: Pen) => void, scale = 1, mirror = false): Place => ({
  key, x, y, z, scale, draw, size: PERSON_SIZE, mirror,
});

// Idle breathing: a slow scale pulse lives on the Place (not the pool key),
// so breathing never re-renders the canvas. Seed offsets the phase per slot.
const breatheAt = (f: number, seed: number) => breathe(f, seed);

/** 0..1 walk cycle phase: one full cycle = 30 frames = 2 steps for march
 *  and carry; run is faster (20 frames per cycle, S04/S05/S06), write is a
 *  slow 2-step hand bob (30 frames per step, S10/S12). */
export const walkPhase = (f: number, pose: string): number => {
  const s = shotAt(f);
  // Round 2: the run cycle is offset +0.25 (a quarter step), so the shot
  // mid-frames (S04 f360, S05 f425, S06 f477) land on maximum stride
  // instead of the legs-together passing position. Batch 2 the run read
  // as standing at every mid-frame: the 4-step quantisation landed all
  // three run mids exactly on phase 0 or 0.5 (sw = 0).
  if (pose === "run") return (((f - s.a) / 20) + 0.25) % 1;
  if (pose === "write") return ((f - s.a) / 30) % 1;
  return ((f - s.a) / 30) % 1;
};

/** everything with a face in shot `id` at frame f (19 shots; the shots
 *  without people have none: S01 hook, S02 lontar vision, S11a/S11b twist
 *  (silhouette only, world.ts), S15 map, S18 map).
 *  Character slots come from story.ts charSlots(f). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const slots = charSlots(f);
  slots.forEach((slot, i) => {
    const sc = breatheAt(f, i * 2.1) * (slot.scale ?? 1);
    // Walk steps are quantized to 4 per cycle so the pool caches 4 drawings;
    // the write bob quantizes to 2 (one hand up, one hand down, alternating).
    // Round 3: stagger the phase by i x 0.25 per slot, so two soldiers in the
    // same shot never show the identical pose every frame (batch 3, S03:
    // both KNIL marched in lockstep; the old "seed offsets phase" comment
    // was never implemented for walk).
    const animated = slot.pose === "march" || slot.pose === "carry" || slot.pose === "run" || slot.pose === "write";
    const steps = slot.pose === "write" ? 2 : 4;
    const wStep = animated ? Math.round((walkPhase(f, slot.pose) + i * 0.25) * steps) % steps : 0;
    const key = `PPL|${slot.role}|${slot.pose}|${wStep}`;
    const phase = animated ? wStep / steps : 0;
    out.places.push(personPlace(slot.x, slot.y, slot.z, key, (p) => drawPerson(p, slot.role, slot.pose, phase), sc, slot.mirror ?? false));
    blob(out, slot.x, slot.y, slot.z, slot.scale ?? 1);
  });
  return out;
};
