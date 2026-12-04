// Ratu Shima cast as lit flat sprites in the 3D world (bridge cast.ts machinery).
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// Engine copied from the Majapahit project; staging is new for Kalingga, 674.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, MALAHAYATI, INONG_1, INONG_2, INONG_3, SULTAN, CORNELIS, FREDERIK, DAVIS,
  PELAUT_1, PELAUT_2, RAKYAT_ACEH, IBU_ACEH, WARGA_1, PRAJURIT_JAWA,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow,
} from "./toon";
import { FPS, SHOTS, boatZ12, marchX6, clamp01, smooth } from "./story";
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
const MALAHAYATI_WHO: Who = { i: 4, o: MALAHAYATI, okey: "malahayati" };
const SULTAN_WHO: Who = { i: 5, o: SULTAN, okey: "sultan" };
const CORNELIS_WHO: Who = { i: 6, o: CORNELIS, okey: "cornelis" };
const FREDERIK_WHO: Who = { i: 7, o: FREDERIK, okey: "frederik" };
const DAVIS_WHO: Who = { i: 8, o: DAVIS, okey: "davis" };
// Inong Balee widows: three jacket/jilbab colours (teal / dark green / brown).
const inong = (v: 1 | 2 | 3, i: number): Who => ({
  i, o: v === 1 ? INONG_1 : v === 2 ? INONG_2 : INONG_3, okey: `inong${v}`,
});
// Rakyat generik reuse the locked outfits (CHARACTER_BIBLE): WARGA_1 (blue + straw
// cap, stout), RAKYAT_ACEH (black songkok), IBU_ACEH (faded earth jilbab).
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

/** shot 1: the harbour wide. Three rakyat stroll the beach in the foreground at
 *  three different depths, so no two overlap in the portrait frame. The ships are
 *  the subject (world.ts); the people are background life, 10-22% tall. */
const rakyatBeach1 = (cam: CamInfo, f: number, out: Stage, startF = 0) => {
  // Shot-local frame: the walkers' x uses the frame WITHIN the shot. With the
  // absolute frame, shot 18 (f1620+) put all three walkers 48-81 m away from
  // the camera axis, invisible (batch 3 projection check: x 1174% / -1288%).
  // startF is the shot's first frame (0 for shot 1, 1620 for shot 18).
  const lf = f - startF;
  walkX(cam, f, out, warga(1, WARGA_1, "warga1"), -3 + lf * 0.05, -6, 0);
  walkDir(cam, f, out, warga(2, RAKYAT_ACEH, "rakyatAceh"), 3 - lf * 0.05, -4, 0, -1, 0);
  walkX(cam, f, out, warga(3, IBU_ACEH, "ibuAceh"), -2 + lf * 0.03, -2, 0);
};

/** shot 2: Malahayati on the beach (VO01: "Mereka pulang tanpa komandannya, dibunuh
 *  seorang perempuan"). She stands at (2, 0, -8), facing the camera, stern and
 *  still, the two Dutch ships looming behind her to the south. Her jilbab is the
 *  maroon frame around her face; the rencong reads at her hip (sword: true). */
const malahayatiBeach2 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 2, 0, -8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }, 1.08));
  blob(out, 2, 0, -8, 1.08);
};

/** shot 3: the audience (VO02: "Namanya Keumalahayati"). The Sultan sits centre on
 *  the throne (0, 1.2, 13.8), white + gold + grey beard, scale 1.12. Malahayati
 *  kneels in supplication on the FIRST STEP in front of the dais (0, 0.3, 10.9):
 *  y 0.3 is the top of step 0 (z 10.5-11.4), NOT y 0, so she is not buried in
 *  the step (rule k, Ratu Shima fix-round 3 lesson). She bows deep, then looks
 *  up at the Sultan over the shot (headTilt 12 to -2). One guard stands at
 *  (-1.1, 1.2, 14.3), fully in frame. Fix round 1 (2026-12-04): she was staged
 *  at y 0 and the camera (z 7.5-8.0, look y 2.6) put her below the frame bottom,
 *  only the top of her jilbab showed; now staged at y 0.3 with the camera
 *  pulled back to z 5.0-5.8 and the look dropped to y 1.6 (story.ts sultanA/B),
 *  so her kneeling body reads whole (55-74% of frame height) with the Sultan
 *  behind her (36-56%). */
const audience3 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const headTilt = 12 - 14 * smooth(clamp01((f - 180) / 60));
  out.places.push(person(cam, SULTAN_WHO, 0, 1.2, 13.8, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 5), facing: 0, tilt: 2, headTilt: -4 }, { mode: "stand" }, 1.12));
  blob(out, 0, 1.2, 13.8, 1.12);
  out.places.push(person(cam, MALAHAYATI_WHO, 0, 0.3, 10.9, { side: false, mirror: false },
    { mode: "sit", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 10, headTilt }, { mode: "stand" }, 1.08));
  blob(out, 0, 0.3, 10.9, 1.08);
  out.places.push(person(cam, warga(12, PRAJURIT_JAWA, "prajurit12"), -1.1, 1.2, 14.3, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 12), facing: 0, tilt: 2 }, { mode: "stand" }));
  blob(out, -1.1, 1.2, 14.3);
};

/** shot 4: mourning at night (VO02: "Suaminya gugur melawan Portugis, dan dia tidak
 *  mau berkabung selamanya"). Malahayati alone at the water's edge (0, 0, -9), head
 *  bowed (headTilt 14, tilt 6, pained face), the night sea behind her. Two widows
 *  stand far behind her to the north (-2.5 / 2.5, z -6), small in frame, also bowed. */
const mourning4 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 0, 0, -9, { side: false, mirror: false },
    { mode: "stand", expr: "pained", blink: lidAt(t, 4), facing: 0, tilt: 6, headTilt: 14 }, { mode: "stand" }, 1.08));
  blob(out, 0, 0, -9, 1.08);
  for (const [i, v, x] of [[13, 1, -2.5], [14, 2, 2.5]] as const) {
    out.places.push(person(cam, inong(v as 1 | 2, i), x, 0, -6, { side: false, mirror: false },
      { mode: "stand", expr: "pained", blink: lidAt(t, i), facing: 0, tilt: 6, headTilt: 12 }, { mode: "stand" }));
    blob(out, x, 0, -6);
  }
};

/** shot 5: the rencong rises (VO02: "Dia minta izin sultan membentuk pasukan dari
 *  para janda prajurit yang gugur"). Malahayati at (0, 0, -6) raises her rencong
 *  (swordUp ramps 0 to 1 over the shot); three widows gather behind her at z -4..-3,
 *  facing the camera. The red banner flies behind them (world.ts). */
const rencongRises5 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  const su = smooth(clamp01((f - 396) / 36));
  out.places.push(person(cam, MALAHAYATI_WHO, 0, 0, -6, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2, swordUp: su }, { mode: "stand" }, 1.08));
  blob(out, 0, 0, -6, 1.08);
  const back: [number, 1 | 2 | 3, number, number][] = [
    [15, 1, -1.8, -4],
    [16, 2, 1.8, -4],
    [17, 3, 0, -3.2],
  ];
  for (const [i, v, x, z] of back) {
    out.places.push(person(cam, inong(v, i), x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 6: the march (VO03: "Seribu janda ikut"). Malahayati leads east along the
 *  beach at z -6, 0.05 m/f (1.5 m/s); three widows follow at 1 m intervals. Their
 *  x is marchX6(f) (story.ts), the same formula the tracking camera uses, so
 *  camera and staging can never drift apart. At the still (f504) the lead is at
 *  x -0.7 with two followers in frame (-1.7, -2.7) and one trailing behind. */
const march6 = (cam: CamInfo, f: number, out: Stage) => {
  const x = marchX6(f);
  walkX(cam, f, out, MALAHAYATI_WHO, x, -6, 468, { expr: "stern" }, 1.08, "march");
  walkX(cam, f, out, inong(1, 21), x - 1.0, -6, 468, { expr: "neutral" }, 1.00, "march");
  walkX(cam, f, out, inong(2, 22), x - 2.0, -6, 468, { expr: "neutral" }, 1.00, "march");
  walkX(cam, f, out, inong(3, 23), x - 3.0, -6, 468, { expr: "neutral" }, 1.00, "march");
};

/** shot 7: the army assembled (VO03: "Lalu jadi dua ribu. Mereka menamai diri Inong
 *  Balee, pasukan para janda"). Malahayati front centre (0, 0, -5), stern; six
 *  widows in two rows behind her (front row x +-1.5, z -3.5; back row x +-2.5 and
 *  +-0.8, z -2.5), three jilbab colours alternating so no two neighbours match.
 *  The camera (story.ts armyA/B) is pulled back + widened to fov 58 so the rows
 *  fit abreast in the portrait frame. */
const army7 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 0, 0, -5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }, 1.08));
  blob(out, 0, 0, -5, 1.08);
  const rows: [number, 1 | 2 | 3, number, number][] = [
    [24, 1, -1.5, -3.5],
    [25, 2, 1.5, -3.5],
    [26, 3, -2.5, -2.5],
    [27, 1, 2.5, -2.5],
    [28, 2, -0.8, -2.5],
    [29, 3, 0.8, -2.5],
  ];
  for (const [i, v, x, z] of rows) {
    out.places.push(person(cam, inong(v, i), x, 0, z, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }));
    blob(out, x, 0, z);
  }
};

/** shot 8: Davis writes (VO04: "Dan catatan pelaut Inggris tahun 1599 membenarkan
 *  satu hal"). Davis stands at his table on the Dutch deck (-8, 1.6, -26.8),
 *  leaning over the open journal (world.ts table + journal at (-8, 1.6, -26.0)),
 *  quill in hand (hold down-right toward the journal). A sailor stands behind him
 *  at (-6.5, 1.6, -27.5), looking out to sea. Deck shots keep the ship STILL.
 *  (The deck action zone is local z +1..+2.5, world z -27..-25.5; the masts stand
 *  north of it, so they rise behind Davis, never between him and the camera.) */
const davisWrites8 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, DAVIS_WHO, -8, 1.6, -26.8, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 8), facing: 0, tilt: 12, headTilt: 10, hold: { side: 1, at: [380, 720] } }, { mode: "stand" }, 1.02));
  blob(out, -8, 1.6, -26.8, 1.02);
  out.places.push(person(cam, warga(31, PELAUT_1, "pelaut31"), -6.5, 1.6, -27.5, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 31), facing: 0, tilt: 2 }, { mode: "stand" }));
  blob(out, -6.5, 1.6, -27.5);
};

/** shot 9: command on the Aceh deck (VO04: "laksamana Aceh waktu itu memang seorang
 *  perempuan"). Malahayati at (4, 1.4, -20.5), stern, still, facing the camera;
 *  two widows flank her at (4±1.2, 1.4, -21.2). The red banner flies above them
 *  (world.ts). Deck shots keep the ship STILL. (The flagship sits at (4, -22), so
 *  the charging sampans can pass it at x 0 in shot 12.) */
const acehDeck9 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 4, 1.4, -20.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }, 1.08));
  blob(out, 4, 1.4, -20.5, 1.08);
  for (const [i, v, x] of [[32, 1, 2.8], [33, 2, 5.2]] as const) {
    out.places.push(person(cam, inong(v as 1 | 2, i), x, 1.4, -21.2, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2 }, { mode: "stand" }));
    blob(out, x, 1.4, -21.2);
  }
};

/** shot 10: orders (VO05: "Bayangkan, di zaman ketika perempuan bahkan jarang disebut
 *  dalam catatan perang"). Malahayati points (point: 1) toward the Dutch ships;
 *  three widows work on deck: one hauls a rope (wave 0.4), two stand ready. */
const orders10 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 4, 1.4, -20.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2, point: 1 }, { mode: "stand" }, 1.08));
  blob(out, 4, 1.4, -20.5, 1.08);
  out.places.push(person(cam, inong(1, 34), 2.8, 1.4, -21.2, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 34), facing: 0, tilt: 6, wave: 0.4 }, { mode: "stand" }));
  blob(out, 2.8, 1.4, -21.2);
  for (const [i, v, x] of [[35, 2, 5.2], [36, 3, 5.9]] as const) {
    out.places.push(person(cam, inong(v as 2 | 3, i), x, 1.4, -21.2, { side: false, mirror: false },
      { mode: "stand", expr: "neutral", blink: lidAt(t, i), facing: 0, tilt: 2 }, { mode: "stand" }));
    blob(out, x, 1.4, -21.2);
  }
};

/** shot 11: the rencong raised (VO05: "dialah yang memegang komando armada").
 *  Malahayati raises her rencong high (swordUp 1); the two widows beside her
 *  raise theirs too (swordUp 0.7). The fleet reads behind them (world.ts). */
const command11 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 4, 1.4, -20.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2, swordUp: 1 }, { mode: "stand" }, 1.08));
  blob(out, 4, 1.4, -20.5, 1.08);
  for (const [i, v, x] of [[37, 1, 2.8], [38, 3, 5.2]] as const) {
    out.places.push(person(cam, inong(v as 1 | 3, i), x, 1.4, -21.2, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 2, swordUp: 0.7 }, { mode: "stand" }));
    blob(out, x, 1.4, -21.2);
  }
};

/** shot 12: the charge (VO06: "Tanggal 11 September 1599, Inong Balee menyerbu kapal
 *  Belanda"). Three sampans surge south from the beach (z -10) toward the Dutch
 *  ships (z -22); boatZ12(f) is the shared formula (story.ts + world.ts). Malahayati
 *  stands in the lead boat, rencong raised (swordUp 0.8), leaning forward (tilt 8);
 *  four widows stand leaning in the two boats behind (z +2, x +-2.5). The boats
 *  (world.ts) move under them at the same z, so nobody floats or sinks. */
const charge12 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS, bz = boatZ12(f);
  out.places.push(person(cam, MALAHAYATI_WHO, 0, 0.4, bz, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 8, headTilt: -2, swordUp: 0.8 }, { mode: "stand" }, 1.08));
  blob(out, 0, 0.4, bz, 1.08);
  const boats: [number, 1 | 2 | 3, number][] = [
    [41, 1, -2.5],
    [42, 2, -2.5],
    [43, 3, 2.5],
    [44, 1, 2.5],
  ];
  for (const [i, v, x] of boats) {
    out.places.push(person(cam, inong(v, i), x, 0.4, bz + 2, { side: false, mirror: false },
      { mode: "stand", expr: "stern", blink: lidAt(t, i), facing: 0, tilt: 8, swordUp: 0.5 }, { mode: "stand" }));
    blob(out, x, 0.4, bz + 2);
  }
};

/** shot 13: the duel (VO06: "Cornelis de Houtman tewas di geladak kapalnya sendiri").
 *  Night on the Dutch deck, torches burning. Malahayati at (-8.6, 1.6, -26.8) in
 *  profile facing east (side view), rencong raised high (swordUp 1). Cornelis at
 *  (-7.4, 1.6, -27.6) in profile facing west, falling back (tilt -6, shock face),
 *  his sword half-raised in defence (swordUp 0.6). A sailor behind them at
 *  (-6.8, 1.6, -28.5) throws his hands up (wave 0.4, shock). Deck shots keep the
 *  ship STILL. (The duel happens in the action zone, local z +1..+2.5, clear of
 *  the masts; the deck torches burn at local z -0.5, behind the duelists.) */
const duel13 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, -8.6, 1.6, -26.8, viewOf(cam, -8.6, -26.8, 1, 0),
    { mode: "stand", expr: "stern", blink: lidAt(t, 4), facing: 0, tilt: 4, swordUp: 1 }, { mode: "stand" }, 1.08));
  blob(out, -8.6, 1.6, -26.8, 1.08);
  out.places.push(person(cam, CORNELIS_WHO, -7.4, 1.6, -27.6, viewOf(cam, -7.4, -27.6, -1, 0),
    { mode: "stand", expr: "shock", blink: lidAt(t, 6), facing: 0, tilt: -6, swordUp: 0.6 }, { mode: "stand" }, 1.06));
  blob(out, -7.4, 1.6, -27.6, 1.06);
  out.places.push(person(cam, warga(45, PELAUT_2, "pelaut45"), -6.8, 1.6, -28.5, { side: false, mirror: false },
    { mode: "stand", expr: "shock", blink: lidAt(t, 45), facing: 0, tilt: 2, wave: 0.4 }, { mode: "stand" }));
  blob(out, -6.8, 1.6, -28.5);
};

/** shot 14: the brother captured (VO06: "dan adiknya ditawan"). Frederik kneels ON
 *  the Dutch deck (-8, 1.6, -26.8): mode "sit" with y = the deck top (1.6), per the
 *  fix-round-3 lesson (a sit figure placed at y 0 on a raised surface is buried to
 *  the chin). Head bowed (headTilt 12), pained face. An Inong widow stands guard
 *  at (-7, 1.6, -28.5), rencong lowered (swordUp 0.2), stern. */
const captive14 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, FREDERIK_WHO, -8, 1.6, -26.8, { side: false, mirror: false },
    { mode: "sit", expr: "pained", blink: lidAt(t, 7), facing: 0, tilt: 8, headTilt: 12 }, { mode: "stand" }, 1.00));
  blob(out, -8, 1.6, -26.8, 1.00);
  out.places.push(person(cam, inong(2, 46), -7, 1.6, -27.5, { side: false, mirror: false },
    { mode: "stand", expr: "stern", blink: lidAt(t, 46), facing: 0, tilt: 2, swordUp: 0.2 }, { mode: "stand" }));
  blob(out, -7, 1.6, -27.5);
};

/** shot 16: the payoff (VO07: "Seorang janda dari Aceh baru saja mengalahkan mereka").
 *  Malahayati on the beach at (1, 0, -7), facing the camera, calm (neutral face,
 *  slight head tilt). The red banner flies behind her (world.ts). Slow push-in;
 *  the half-second of silence before "Seorang janda dari Aceh" is carried by the
 *  stillness of this shot. */
const payoff16 = (cam: CamInfo, f: number, out: Stage) => {
  const t = f / FPS;
  out.places.push(person(cam, MALAHAYATI_WHO, 1, 0, -7, { side: false, mirror: false },
    { mode: "stand", expr: "neutral", blink: lidAt(t, 4), facing: 0, tilt: 2, headTilt: -2 }, { mode: "stand" }, 1.08));
  blob(out, 1, 0, -7, 1.08);
};

/** everything with a face in shot `id` at frame f (19 shots; the sailing-away shot 15,
 *  the memorial shot 17 and the end card 19 have no characters). */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 1) rakyatBeach1(cam, f, out);
  if (id === 2) malahayatiBeach2(cam, f, out);
  if (id === 3) audience3(cam, f, out);
  if (id === 4) mourning4(cam, f, out);
  if (id === 5) rencongRises5(cam, f, out);
  if (id === 6) march6(cam, f, out);
  if (id === 7) army7(cam, f, out);
  if (id === 8) davisWrites8(cam, f, out);
  if (id === 9) acehDeck9(cam, f, out);
  if (id === 10) orders10(cam, f, out);
  if (id === 11) command11(cam, f, out);
  if (id === 12) charge12(cam, f, out);
  if (id === 13) duel13(cam, f, out);
  if (id === 14) captive14(cam, f, out);
  if (id === 16) payoff16(cam, f, out);
  if (id === 18) rakyatBeach1(cam, f, out, 1620);
  return out;
};
export { LIGHTS };
