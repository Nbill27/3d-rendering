// Ratu Shima cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Engine copied from the Majapahit project; staging is new for Kalingga, 674.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, SHIMA, PANGERAN, RAJAARAB, MENTERI_1, MENTERI_2, MENTERI_3,
  WARGA_1, WARGA_2, IBU, PRAJURIT_JAWA,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow,
} from "./toon";
import { FPS, SHOTS, princeZ12, clamp01, smooth } from "./story";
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
const SHIMA_WHO: Who = { i: 4, o: SHIMA, okey: "shima" };
const PANGERAN_WHO: Who = { i: 5, o: PANGERAN, okey: "pangeran" };
const RAJAARAB_WHO: Who = { i: 6, o: RAJAARAB, okey: "rajaarab" };
// Rakyat generik reuse the locked Papua outfits (CHARACTER_BIBLE): WARGA_1 (blue +
// straw cap, stout), WARGA_2 (terracotta, black hair), IBU (teal top + purple dress).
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
const walkZ = (cam: CamInfo, f: number, out: Stage, who: Who, x: number, z: number, startF: number, fo: FrontOpts = {}, scale = 1, mode: "march" | "run" = "march") =>
  walkDir(cam, f, out, who, x, z, startF, 0, 1, fo, scale, mode);

/** shot 1: the crossroads wide. Four rakyat pass at a distance on the roads, at four
 *  different depths so no two overlap in the portrait frame: two cross east-west
 *  past the bag, one strolls the north edge, one walks the far south road. The bag
 *  is the subject (world.ts glow); the people are background life, 10-22% tall. */
const rakyatPass1 = (cam: CamInfo, f: number, out: Stage) => {
  walkX(cam, f, out, warga(1, WARGA_1, "warga1"), -3 + f * 0.05, -6, 0);
  walkDir(cam, f, out, warga(2, WARGA_2, "warga2"), 3 - f * 0.05, -1.5, 0, -1, 0);
  walkX(cam, f, out, warga(3, IBU, "ibu"), -2 + f * 0.03, 3, 0);
  walkDir(cam, f, out, warga(4, WARGA_2, "warga2b"), 2.5 - f * 0.04, -8, 0, -1, 0);
};

/** shot 2: the hesitant walker. WARGA_2 walks east along the east-west road toward the
 *  bag (x -5 to -1.6, f102-147), STOPS and stares at it (f147-162, nervous, head bowed),
 *  then turns and walks back west (f162-192). At the still (f147) he stands 1.6 m west
 *  of the bag, in profile facing it (side view, mode "stand" in BOTH opts: the
 *  batch-3 lesson, an empty side opts defaults to "march" and the legs would splay). */
const walkerHesitate2 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const who = warga(11, WARGA_2, "warga2");
  if (f < 147) {
    walkX(cam, f, out, who, -5 + (f - 102) * 0.0756, -2, 102);
  } else if (f < 162) {
    out.places.push(person(cam, who, -1.6, 0, -2, viewOf(cam, -1.6, -2, 1, 0),
      { mode: "stand", expr: "nervous", blink: lidAt(t, 11), facing: 0, tilt: 4, headTilt: 6 }, { mode: "stand" }));
    blob(out, -1.6, 0, -2);
  } else {
    walkDir(cam, f, out, who, -1.6 - (f - 162) * 0.057, -2, 162, -1, 0);
  }
};

/** shot 3: Shima on the throne (VO01: "Tahun 674, di Kerajaan Kalingga, Jawa Tengah,
 *  Ratu Shima"). She stands centre on the dais (0, 1.2, 13.8), purple dress + tall gold
 *  crown, stern, still, facing the camera. Two guards flank the throne at x +-0.8,
 *  z 14.3 (just in front of the throne armrests, beside the dais edge): FIX fix-round
 *  batch 1 (parent score 7.5, shot 3) - at x +-1.15, z 14.9 both guards were cut by
 *  the frame edges (only ~60% of each body visible). At +-0.8 each guard spans
 *  ~2-16 deg off-axis vs 16.65 deg half-fov, so both fit whole in the frame.
 *  All frontal, stern: the queen at rest, the law about to be spoken. */
const shimaThrone3 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, SHIMA_WHO, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -4 }, { mode: "stand" }, 1.08));
  blob(out, 0, 1.2, 13.8, 1.08);
  for (const [i, gx] of [[12, -0.8], [13, 0.8]] as const) {
    out.places.push(person(cam, warga(i, PRAJURIT_JAWA, `prajurit${i}`), gx, 1.2, 14.3, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2 }, { mode: "stand" }));
    blob(out, gx, 1.2, 14.3);
  }
};

/** shot 4: the decree (VO01: "bikin hukum paling keras se-Jawa"). Shima centre raises
 *  her hand (wave 0.8: the raised open hand of a decree, not a greeting); two
 *  ministers flank her at x +-1.1, bowed (tilt 10, headTilt 12), listening. Same
 *  low-hero family as shot 3, pulled back + widened so all three fit abreast. */
const decree4 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, SHIMA_WHO, 0, 1.2, 14.2, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -4, wave: 0.8 }, { mode: "stand" }, 1.08));
  blob(out, 0, 1.2, 14.2, 1.08);
  const mins: [number, Outfit, string, number][] = [
    [14, MENTERI_1, "menteri1", -1.1],
    [15, MENTERI_2, "menteri2", 1.1],
  ];
  for (const [i, o, okey, mx] of mins) {
    out.places.push(person(cam, warga(i, o, okey), mx, 1.2, 14.0, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 10, headTilt: 12 }, { mode: "stand" }));
    blob(out, mx, 1.2, 14.0);
  }
};

/** shot 5: the hand and the keris (VO01: "ketahuan mencuri, tangan dipotong").
 *  Close-up on the stone table (world.ts: table + coins + keris at (0, 0.9, 6)).
 *  The CROWN PRINCE stands behind the table (PANGERAN_WHO: emerald tunic #1E6B4A +
 *  gold udeng + keris at his hip, exactly as in shot 12; FIX fix-round 2: the old
 *  staging used WARGA_2 here, so he read orange + black hair with no udeng, which
 *  contradicts toon.ts PANGERAN and CHARACTER_BIBLE). His right arm REACHES down
 *  toward the coins (toon.ts hold: hand target in canvas units, front of the
 *  torso), then PULLS BACK. The reach is a smooth ramp f472-508 (k 0 to 1), the
 *  pullback f508-543 (k 1 to 0), so at the still (f508) the hand is fully extended,
 *  just below-right of the coin pile in screen space. The keris is a 3D prop on the
 *  table, not a drawn sword: it lies across the coins, the guard's warning. */
const thiefTable5 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const k = f < 508 ? smooth(clamp01((f - 472) / 36)) : 1 - smooth(clamp01((f - 508) / 35));
  const hx = 350 + 80 * k, hy = 640 + 160 * k;
  out.places.push(person(cam, PANGERAN_WHO, 0, 0, 7.5, { side: false, mirror: false },
    { mode: "stand", expr: "nervous", blink: lidAt(t, 5), facing: 0, tilt: 4, headTilt: 6, hold: { side: 1, at: [hx, hy] } }, { mode: "stand" }));
  blob(out, 0, 0, 7.5);
};

/** shot 6: the Arab king does not believe (VO02: "Seorang raja Arab dengar kabar itu,
 *  dan dia tidak percaya"). He stands at the roadside (1.2, 0, -5.5), the biggest
 *  figure in the video (scale 1.12, white + gold + black beard + big white sorban),
 *  leaning forward (tilt 8), one hand raised in doubt (wave 0.5), head shaking
 *  slowly (headTilt oscillates +-3 deg). The bag reads behind him, low in frame. */
const arabDoubt6 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, RAJAARAB_WHO, 1.2, 0, -5.5, { side: false, mirror: false },
    { mode: "stand", expr: "sceptic", blink: lidAt(t, 6), facing: 0, tilt: 8, headTilt: -4 + 3 * Math.sin(t * 2), wave: 0.5 }, { mode: "stand" }, 1.12));
  blob(out, 1.2, 0, -5.5, 1.12);
};

/** shot 7: the king places the bag (VO02: "Jadi dia taruh sekantong emas di
 *  persimpangan jalan"). He bends over the bag (tilt 16, headTilt 14, hand reaching
 *  down with hold), 1.4 m south of it. FIX fix-round 2: he stands at x 1.2 (east),
 *  NOT x 0.4: at x 0.4 his body (drawn half-width ~0.30 m) covered the bag's east
 *  half from the south camera (min separation 0.6 deg). At x 1.2 the bag reads
 *  whole, west of his silhouette, min separation 5.0 deg at the still (f715).
 *  The hold target moved with him: [180, 880] puts the reaching hand down-WEST
 *  (canvas left of centre = the king's right hand), toward the bag, clear of it
 *  (hand at ~x 0.91, y 0.23, az 7.5 deg vs the bag's east edge at 2.3 deg).
 *  Four rakyat watch from the NORTH side of the bag (x +-2.6 / +-1.4, z 0.8-1.2):
 *  from the south camera they face the bag AND the camera, so their watching
 *  faces read. Nobody touches the gold. */
const arabPlaces7 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, RAJAARAB_WHO, 1.2, 0, -3.4, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 6), facing: 0, tilt: 16, headTilt: 14, hold: { side: 1, at: [180, 880] } }, { mode: "stand" }, 1.12));
  blob(out, 1.2, 0, -3.4, 1.12);
  const watch: [number, Outfit, string, number, number][] = [
    [21, WARGA_1, "warga1", -2.6, 0.8],
    [22, WARGA_2, "warga2", -1.4, 1.2],
    [23, IBU, "ibu", 1.4, 1.2],
    [24, WARGA_1, "warga1b", 2.6, 0.8],
  ];
  for (const [i, o, okey, x, z] of watch) {
    out.places.push(person(cam, warga(i, o, okey), x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2, headTilt: 4 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 8: the crowd stares (VO02: "persis di depan mata semua orang"). Six rakyat
 *  ring the bag: two in profile flanking it at x +-2.1 (FIX fix-round 2: at +-2.5
 *  each was cut half off by the frame edge; at +-2.1 the bearing from crowdA is
 *  13.9 deg vs 16.7 deg horizontal half-fov, outer silhouette edge at 15.8 deg,
 *  so both fit whole), four more behind it to the north. FIX fix-round 2: the two
 *  middle back figures moved from (±0.8, z 1.2) to (±1.2, z 1.9), and the bag glow
 *  is dimmed in this shot (world.ts shot8K 0.65): the glow sprite (scale 1.6,
 *  additive, radius 5.4 deg from the south camera) used to wash them out, their
 *  mid-bodies sitting right at its edge. Now they sit 6.8 deg from the bag centre
 *  vs a 3.5 deg glow radius, clear of the halo. All still, heads turned to the
 *  gold. Nobody moves, nobody touches. */
const crowd8 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, warga(25, WARGA_1, "warga1"), -2.1, 0, -2, viewOf(cam, -2.1, -2, 1, 0),
    { mode: "stand", expr: "neutral", blink: lidAt(t, 25), facing: 0, tilt: 2, headTilt: 4 }, { mode: "stand" }));
  blob(out, -2.1, 0, -2);
  out.places.push(person(cam, warga(26, WARGA_2, "warga2"), 2.1, 0, -2, viewOf(cam, 2.1, -2, -1, 0),
    { mode: "stand", expr: "neutral", blink: lidAt(t, 26), facing: 0, tilt: 2, headTilt: 4 }, { mode: "stand" }));
  blob(out, 2.1, 0, -2);
  const back: [number, Outfit, string, number, number][] = [
    [27, WARGA_2, "warga2b", -2.2, 0.8],
    [28, IBU, "ibu", -1.2, 1.9],
    [29, WARGA_1, "warga1b", 1.2, 1.9],
    [30, WARGA_2, "warga2c", 2.2, 0.8],
  ];
  for (const [i, o, okey, x, z] of back) {
    out.places.push(person(cam, warga(i, o, okey), x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2, headTilt: 4 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 12: the prince walks north up the road (VO04: "Sampai suatu hari, yang
 *  menyentuhnya justru putra mahkota"). walkZ at 0.05 m/f (1.5 m/s), emerald green +
 *  gold udeng + keris, the only green figure in the video. His z is princeZ12(f)
 *  (story.ts), the same formula the tracking camera uses, so camera and staging
 *  can never drift apart. */
const princeWalk12 = (cam: CamInfo, f: number, out: Stage) => {
  walkZ(cam, f, out, PANGERAN_WHO, 0, princeZ12(f), 1077, { expr: "neutral" }, 1.00, "march");
};

/** shot 13: the foot on the bag (VO04: "Kakinya tidak sengaja menginjak kantong itu").
 *  The prince approaches from z -3.9 to z -2.5 (f1194-1234), then stands with his
 *  forward foot over the bag. The walk phase is tuned so phase = 0 EXACTLY at the
 *  still (f1247, startF 1202: 1247-1202 = 45 = 3x15): at phase 0 the near foot plants
 *  forward, 0.4 m ahead of his centre, on the bag (world.ts squashes the bag in
 *  shots 13-14, so the press reads). Side view from the low east camera
 *  (story.ts footA/B). */
const princeStep13 = (cam: CamInfo, f: number, out: Stage) => {
  const pz = Math.min(-2.5, -3.9 + (f - 1194) * 0.035);
  walkZ(cam, f, out, PANGERAN_WHO, 0, pz, 1202, { expr: "nervous" }, 1.00, "march");
};

/** shot 14: the prince freezes (VO04, beat holds). He stands over the bag, head bowed
 *  to his foot (headTilt 12, tilt 6, shock face). Three rakyat gasp at the sides:
 *  hands half-raised to their mouths (wave 0.4), shock faces. The crowd clusters
 *  near the bag (x +-1.5, z -2 and one north of it): the portrait frame cannot fit
 *  a wide crowd at this depth. */
const princeFreeze14 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, PANGERAN_WHO, 0, 0, -2.6, { side: false, mirror: false },
    { mode: "stand", expr: "shock", blink: lidAt(t, 5), facing: 0, tilt: 6, headTilt: 12 }, { mode: "stand" }, 1.00));
  blob(out, 0, 0, -2.6, 1.00);
  const gasp: [number, Outfit, string, number, number][] = [
    [31, WARGA_1, "warga1", -1.5, -2.0],
    [32, WARGA_2, "warga2", 1.5, -2.0],
    [33, IBU, "ibu", 0.8, 0.5],
  ];
  for (const [i, o, okey, x, z] of gasp) {
    out.places.push(person(cam, warga(i, o, okey), x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "shock", blink: lidAt(t, i), facing: 0, tilt: 2, wave: 0.4 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 15: the verdict (VO05: "Ratu Shima tidak ragu. Anak sendiri tetap dihukum
 *  mati"). Same low-hero throne framing as shot 3, but NIGHT (cold blue light) and
 *  Shima's hand RAISED to pass the sentence (wave 0.85). The guards stand at her
 *  sides, still, at x +-0.8, z 14.3 (same fix as shot 3: fully in frame). Smoke-test frame f1407. */
const shimaVerdict15 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, SHIMA_WHO, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -4, wave: 0.85 }, { mode: "stand" }, 1.08));
  blob(out, 0, 1.2, 13.8, 1.08);
  for (const [i, gx] of [[12, -0.8], [13, 0.8]] as const) {
    out.places.push(person(cam, warga(i, PRAJURIT_JAWA, `prajurit${i}`), gx, 1.2, 14.3, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2 }, { mode: "stand" }));
    blob(out, gx, 1.2, 14.3);
  }
};

/** shot 16: the ministers beg (VO06: "Seluruh menteri berlutut memohon"). Three
 *  ministers KNEEL (mode "sit": the closest the cast system has to kneeling) ON
 *  the second stair step (y 0.9, z 12.5), facing north toward the throne, three
 *  jacket colours (teal / brown / pale purple) so no two read as twins. Each
 *  gestures differently: one bows deep, one raises both begging hands, one bows
 *  his head.
 *  FIX fix-round 3 (parent score 6.5, BELOW BAR): the old staging knelt them at
 *  (x, 0, 11.5), but the stair step i=1 at z 11.4..12.3 has top y 0.6, so their
 *  sit figures (0.09..0.76 m tall) were buried to the chin and only their heads
 *  showed above the step face. Kneeling ON the step (y 0.9, the step i=2 top at
 *  z 12.3..13.2) puts the whole figure above the stone. x narrowed to +-0.8 so
 *  all three fit with margin at the new camera (outer edge 15.7 deg vs 18.0 deg
 *  horizontal half-fov). */
const ministers16 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const three: [number, Outfit, string, number, FrontOpts][] = [
    [34, MENTERI_1, "menteri1", -0.8, { tilt: 14, headTilt: 16 }],
    [35, MENTERI_2, "menteri2", 0, { wave: 0.7 }],
    [36, MENTERI_3, "menteri3", 0.8, { headTilt: 14 }],
  ];
  for (const [i, o, okey, x, gesture] of three) {
    out.places.push(person(cam, warga(i, o, okey), x, 0.9, 12.5, { side: false, mirror: false },
      { mode: "sit", expr: "pained", blink: lidAt(t, i), facing: 0, tilt: 2, ...gesture }, { mode: "stand" }));
    blob(out, x, 0.9, 12.5);
  }
};

/** shot 17: mercy (VO06: "Akhirnya hukuman itu diringankan. Bukan dibebaskan, kakinya
 *  yang menyentuh emas itu dipotong"). Shima's hand LOWERS over the shot (wave 0.8
 *  down to 0); the prince kneels (mode "sit") ON the first stair step (y 0.6,
 *  z 11.8), head bowed, his foot forward: the foot that touched the gold.
 *  FIX fix-round 3 (parent score 7.5, shot 17): the old staging knelt him at
 *  (0.7, 0, 11.8), but the stair step i=1 at z 11.4..12.3 has top y 0.6, so his
 *  sit figure (0.09..0.76 m) was buried to the chin and only his head showed,
 *  at the bottom-left corner. Kneeling ON the step (y 0.6) puts the whole figure
 *  above the stone; the camera (story.ts mercyA/B) is pulled back and its look
 *  lowered so he reads whole, clear of the big text band. */
const mercy17 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const wave = 0.8 * (1 - clamp01((f - 1533) / 60));
  out.places.push(person(cam, SHIMA_WHO, 0, 1.2, 14.2, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2, wave }, { mode: "stand" }, 1.08));
  blob(out, 0, 1.2, 14.2, 1.08);
  out.places.push(person(cam, PANGERAN_WHO, 0.7, 0.6, 11.8, { side: false, mirror: false },
    { mode: "sit", expr: "pained", blink: lidAt(t, 5), facing: 0, tilt: 8, headTilt: 14 }, { mode: "stand" }, 1.00));
  blob(out, 0.7, 0.6, 11.8, 1.00);
};

/** shot 18: the traveller (VO07: "Jadi kalau kamu lewat jalan itu hari ini"). A lone
 *  WARGA_1 walks east past the bag (x -2.7 to 2.7 over the shot, 0.05 m/f), glances
 *  at it as he passes (headTilt dips mid-shot), and keeps walking. The bag is
 *  still there, still glowing. */
const traveller18 = (cam: CamInfo, f: number, out: Stage) => {
  const glance = Math.max(0, 1 - Math.abs(f - 1776) / 30);
  walkX(cam, f, out, warga(41, WARGA_1, "warga1"), -2.7 + (f - 1722) * 0.05, -2.5, 1722,
    { expr: "neutral", headTilt: 6 * glance });
};

/** shot 19: Shima at the roadside (VO07: "beranikah kamu menyentuh emas yang bukan
 *  milikmu?"). She stands at (1.5, 0, -6), facing south at the camera, calm
 *  (neutral face, slight head tilt). The bag reads low in the frame behind her. */
const shimaRoad19 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, SHIMA_WHO, 1.5, 0, -6, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }, 1.08));
  blob(out, 1.5, 0, -6, 1.08);
};

/** everything with a face in shot `id` at frame f (20 shots; the time-lapse shots
 *  9, 10, 11 and the end card 20 have no characters). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 1) rakyatPass1(cam, f, out);
  if (id === 2) walkerHesitate2(cam, f, out);
  if (id === 3) shimaThrone3(cam, f, out);
  if (id === 4) decree4(cam, f, out);
  if (id === 5) thiefTable5(cam, f, out);
  if (id === 6) arabDoubt6(cam, f, out);
  if (id === 7) arabPlaces7(cam, f, out);
  if (id === 8) crowd8(cam, f, out);
  if (id === 12) princeWalk12(cam, f, out);
  if (id === 13) princeStep13(cam, f, out);
  if (id === 14) princeFreeze14(cam, f, out);
  if (id === 15) shimaVerdict15(cam, f, out);
  if (id === 16) ministers16(cam, f, out);
  if (id === 17) mercy17(cam, f, out);
  if (id === 18) traveller18(cam, f, out);
  if (id === 19) shimaRoad19(cam, f, out);
  return out;
};
export { LIGHTS };
