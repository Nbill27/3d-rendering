// Trulek Jawa cast as lit flat sprites in the 3D world.
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas
// per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing ones
// get a soft multiply contact blob. Cards, effects and blobs live on the NOINK layer.
// 12-shot board 2026-12-07 (story.ts): the cast is the TRULEK BIRD only.
// The old 19-shot cast (researchers, hunter, feather, red list book,
// museum drawer props) is gone; the bird carries every shot it appears in.
// Anti-kaku (wowo 2026-12-07 12:42): the bird is a living animal, not a
// rigid cutout. Walking uses a real walk cycle (drawBirdWalk, phase from
// story.ts walkPhase, quantized to 8 pool-cached drawings per cycle),
// foraging is a slow head dip (drawBirdForage, foragePhase), flying is a real
// flap arc (drawBirdFly, flapPhase), idle birds breathe (a slow scale
// pulse) and turn their heads (stand <-> look on a slow timer). Poses vary
// per shot: walk, face, forage, fly, flock idle, silhouette.
// B05v2 (wowo 2026-12-07 15:08): the peck is RETIRED. B05 is now a bird
// half-hidden in the reeds, foraging from a low crouch (drawBirdForage,
// foragePhase): a slow head dip to the water, body low and level.
import * as THREE from "three";
import { Pen, fxContact, fxShadow } from "./toon";
import { FPS, SHOTS, clamp01, birdPos, shotAt, walkPhase, foragePhase, flapPhase, flapModel } from "./story";
import { drawBirdSide, drawBirdFront, drawBirdFace, drawBirdWalk, drawBirdForage, drawBirdFly, drawBirdSilhouette, BirdPose, BirdExpr } from "./bird";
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
// Flying bird billboard: landscape 1000 x 600 design units (2.16 m wide,
// 1.30 m tall), centred on the bird (the flying bird is placed by its
// centre in the air, not by its feet). world.ts keeps a separate actor
// pool for it (flyActor), selected by Place.geo === "fly".
export const FLY_BODY = (() => { const g = new THREE.PlaneGeometry(1000 * SU, 600 * SU); return g; })();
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

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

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

// The bird is staged at scale 1.0 (Ricks oversized billboard: the BODY
// geometry is 600 x 1000 units at SU 0.00216, so scale 1 is a 2.16 m tall
// billboard; the bird drawing fills 85-90 percent of the canvas height,
// about 1.9 m on screen). The bird never stands next to a human in any
// shot, so there is no visible scale clash. Bird canvas 1200 x 2000, k 2
// (design space 600 x 1000, like the human cast). The flying bird uses the
// landscape FLY_BODY geometry (1000 x 600 units, 2.16 m wide) with a
// 2000 x 1200 canvas, k 2.
const BIRD_SIZE: [number, number, number] = [1200, 2000, 2];
const FLY_SIZE: [number, number, number] = [2000, 1200, 2];
const birdPlace = (x: number, y: number, z: number, key: string, draw: (p: Pen) => void, scale = 1): Place => ({
  key, x, y, z, scale, draw, size: BIRD_SIZE,
});
const birdFlyPlace = (x: number, y: number, z: number, key: string, draw: (p: Pen) => void, scale = 1, roll = 0): Place => ({
  key, x, y, z, scale, draw, size: FLY_SIZE, geo: "fly", roll,
});

// Idle breathing: a slow scale pulse (about one breath per 3 s, plus or
// minus 0.8 percent), so a standing bird is never a frozen cutout. The
// scale lives on the Place (not the pool key), so breathing never
// re-renders the canvas. Seed offsets the phase per bird.
const breathe = (f: number, seed: number) => 1 + 0.008 * Math.sin((f / 30) * (Math.PI * 2 / 3) + seed);
// Idle head turn: the bird looks around (stand <-> look) on a slow timer,
// 30 frames of looking per 150-frame cycle, offset per bird. The pose is
// in the pool key, so the turn re-renders the canvas once per switch.
const idlePose = (f: number, seed: number): BirdPose => (((f + seed * 37) % 150) > 120 ? "look" : "stand");

// B02 (f120-239) and B04 (f360-479): the bird walks along birdPos(f), a
// real walk cycle driven by walkPhase(f) (one full cycle per 30 frames).
// The phase is quantized to 8 steps, so the pool caches 8 drawings per
// cycle and the walk reads as smooth motion, not a snap. Retention
// micro-loop (2026-12-07 14:00): at second 15 (f450, inside B04) the
// bird does ONE quick head-turn snap (look back over the shoulder and
// return), so the 15 s mark has a visible beat. lookT is a cosine bump
// over f440-460 (0 at f440, 1 at f450, 0 at f460), quantized to 8 steps
// and carried in the pool key, so the turn is cached like the walk
// steps. B02 has no beat (lookT 0).
const birdWalk = (f: number, out: Stage) => {
  const [x, , z] = birdPos(f);
  const step = Math.round(walkPhase(f) * 8) % 8;
  let lookT = 0;
  if (shotAt(f).id === 4 && f >= 440 && f <= 460) lookT = (1 - Math.cos(((f - 440) / 20) * Math.PI * 2)) / 2;
  const lookStep = Math.round(lookT * 8);
  out.places.push(birdPlace(x, 0, z, `BIRD|walk|${step}|${lookStep}`, (p) => drawBirdWalk(p, step / 8, lookStep / 8)));
  blob(out, x, 0, z);
};

// B01 (f0-119): establishing habitat WITH the bird in the foreground
// (retention fix 2026-12-07 14:00, Studio data 7 Des 2026: frame 0 needs
// a face, or viewers do not stay). A single lapwing stands idle at
// (0.8, 0, 4) in the foreground, breathing and turning its head on the
// idle timer, ~20% of frame height at f0 growing to ~31% as the camera
// pushes in toward it. The bird stands on the shrunk mud disc (5.06 m
// from (0,-1), under the 5.2 m radius). This is a deliberate deviation
// from the board panel (which shows a pure landscape); the retention
// rule takes precedence for frame 0.
const birdB01 = (f: number, out: Stage) => {
  const sc = breathe(f, 0);
  const pose = idlePose(f, 1);
  out.places.push(birdPlace(0.8, 0, 4, `BIRD|b01|${pose}`, (p) => drawBirdSide(p, pose, "alert"), sc));
  blob(out, 0.8, 0, 4);
};

// B03 (f240-359): face close-up at the anchor, head ~48 percent of canvas
// height. Blinks via lidAt. The head lowers mid-shot (f330) from "alert"
// to "down", the expression snap, so the start-vs-mid pair shows a visible
// change instead of one frozen drawing. Batch 5 fix 2026-12-07: the eye
// was STILL closed at f300 in the batch 4 still, even though the snap had
// been moved to f330. The snap was never the cause: the eye was closed by
// the RANDOM BLINK SCHEDULE. lidAt(t, 1) gives blink = 1 at f300 (a blink
// lands on frames 298-301 for seed 1), so drawBirdFace drew the eye as a
// horizontal stroke at exactly the mid-shot frame. The blink seed is now
// 2, verified numerically with the exact lidAt/hh code: blink = 0 at
// f300, with blinks still landing at f249-252, 315-318, 351-354 inside
// B03, so the blink motion is kept and the still frame shows an open eye.
// (INK = #241726, dark plum/maroon, is why the closed-eye stroke read as
// a "dark-red dash" in the still.)
const birdFace = (f: number, out: Stage) => {
  const t = f / FPS;
  const blink = lidAt(t, 2);
  const expr: BirdExpr = f < 330 ? "alert" : "down";
  const [x, , z] = birdPos(f);
  out.places.push(birdPlace(x, 0, z, `BIRD|face|${blink}|${expr}`, (p) => drawBirdFace(p, blink, expr)));
};

// B05 (f480-599): the bird forages half-hidden in the reeds at
// (0, 0, 0.5), a slow head dip driven by foragePhase(f) (one dip per 60
// frames). B05v2 (wowo 2026-12-07 15:08, "masa nunduknya aneh"): the old
// peck pose is RETIRED (scored 68 in batch 6, failed twice). The dip is
// a smooth neck arc with a cosine ease k = (1 - cos(phase * 2pi)) / 2,
// so the head arcs down to the water and back up with no snap;
// quantized to 8 steps, so the pool caches 9 drawings per dip and the
// arc reads as smooth motion. The body stays LOW and LEVEL through the
// dip (bird.ts forageSearch/forageDip share bodyDy 150); only the head
// and neck move. The reed clumps (world.ts b05ReedsL/b05ReedsBack) frame
// the bird on the tail side; the head side stays clear.
const birdForage = (f: number, out: Stage) => {
  const [x, , z] = birdPos(f);
  const ph = foragePhase(f);
  const k = (1 - Math.cos(ph * Math.PI * 2)) / 2;
  const step = Math.round(k * 8);
  out.places.push(birdPlace(x, 0, z, `BIRD|forage|${step}`, (p) => drawBirdForage(p, step / 8)));
  blob(out, x, 0, z);
};

// B06 (f600-749): the bird flies across the marsh along birdPos(f) (in
// the air, y 3.5-4.5), a real flap arc driven by flapPhase(f) (one flap
// per 12 frames, 2.5 Hz). Landscape billboard, no contact blob (it is in the air).
// The phase is quantized to 8 steps per flap.
// Batch 6 fix 2026-12-07: the flying bird was ~20% wide, too small to
// read as the subject of the board's flying shot. The fly actor scale is
// now 1.5 (wingspan ~1.76 m, ~30% of frame height), so the bird is the
// clear subject. The B07 distant flyers keep scale 0.65 (they are far).
// Batch 9 fix 2026-12-07 (wowo 16:47, "kaya berenang"): the body bobs
// and pitches with the flap (flapModel bob/pitch, same quantized step
// as the wings, so body and wings stay in sync). Bob/pitch live on the
// Place (not the pool key), like breathe, so they never re-render the
// canvas. The flight PATH (birdPos) is unchanged: the bob is a +/-0.12 m
// oscillation around it, the pitch a +/-5 deg roll of the billboard.
const birdFly = (f: number, out: Stage, scale = 1, slow = false) => {
  const [x, y, z] = birdPos(f);
  const ph = slow ? ((f - 750) / 40) % 1 : flapPhase(f);
  const step = Math.round(ph * 8) % 8;
  const m = flapModel(step / 8);
  out.places.push(birdFlyPlace(x, y + m.bob, z, `BIRD|fly|${step}`, (p) => drawBirdFly(p, step / 8), scale, m.pitch));
};

// B07 (f750-899): life in the habitat. Three birds on the ground, each
// breathing and turning its head on its own timer (different seeds, so
// they never move in sync), plus two small birds flying in the distance
// (scale 0.5, slow flap). The hero bird is at birdPos(f) = (0, 0, -4).
const birdFlock = (f: number, out: Stage) => {
  // Batch 5 fix 2026-12-07: the left ground bird was at (-4, 0, -2) and
  // its 1.296 m billboard extended off the left edge at f825 (half cut
  // off in the batch 4 still). It is now at (-3, 0, -2), about 11 percent
  // of frame width further right, fully in frame.
  const spots: [number, number, number][] = [[-3, 0, -2], [0, 0, -4], [3, 0, -1]];
  spots.forEach(([x, , z], i) => {
    const sc = breathe(f, i * 2.1);
    // The third bird faces the camera (redrawn front view: one wattle
    // patch, visible beak, dark eyes), so the flock is not three
    // identical side views; the other two walk the idle stand/look cycle.
    if (i === 2) {
      out.places.push(birdPlace(x, 0, z, "BIRD|front", (p) => drawBirdFront(p), sc));
    } else {
      const pose = idlePose(f, i + 1);
      out.places.push(birdPlace(x, 0, z, `BIRD|idle|${pose}`, (p) => drawBirdSide(p, pose, "alert"), sc));
    }
    blob(out, x, 0, z);
  });
  // two distant flyers, small and slow, for depth. Batch 4 fix: the old
  // positions (-10, 6, -20) and (12, 7, -25) were 20-21 degrees off the
  // pan axis, outside the 17.3 degree horizontal half-fov, so they never
  // appeared in the B07 still. The new spots are 14.8 and 15.7 degrees
  // off-axis, inside the frame, and the scale is 0.65 (about 1.4 m wide),
  // so they read as two real birds, not specks.
  for (const [fx, fy, fz] of [[-6, 5, -18], [7, 6, -22]] as const) {
    const step = Math.round((((f - 750) / 40) % 1) * 8) % 8;
    // Batch 9: same flap model as the hero flyer (bob + pitch from the
    // same quantized step), so the distant birds flap with the same
    // powered beat, just slower (40 f per flap) and smaller (0.65).
    const m = flapModel(step / 8);
    out.places.push(birdFlyPlace(fx, fy + m.bob, fz, `BIRD|flyFar|${step}`, (p) => drawBirdFly(p, step / 8), 0.65, m.pitch));
  }
};

// B11 (f1350-1499): the bird as a pure black silhouette against the
// orange sunset at (0, 0, -2). A slow scale breath and a tiny roll sway
// keep it alive; the reeds and the sun path do the visible moving.
const birdSilhouette = (f: number, out: Stage) => {
  const [x, , z] = birdPos(f);
  const sc = 1 + 0.005 * Math.sin((f / 30) * (Math.PI * 2 / 5));
  out.places.push({ ...birdPlace(x, 0, z, "BIRD|silhouette", (p) => drawBirdSilhouette(p), sc), roll: 0.01 * Math.sin((f / 30) * (Math.PI * 2 / 7)) });
};

/** everything with a face in shot `id` at frame f (12 shots; the shots
 *  without the bird have none: B08 excavator, B09 dry land, B10 photo
 *  card, B12 sunset pull-out). B01 has the foreground bird (retention
 *  fix 2026-12-07: frame 0 needs a face). The bird's ground/air
 *  position is story.ts birdPos(f); B01 places its bird itself at
 *  (0.8, 0, 4); B07 places two extra ground birds and two distant
 *  flyers itself. */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id === 1) birdB01(f, out);
  if (id === 2 || id === 4) birdWalk(f, out);
  if (id === 3) birdFace(f, out);
  if (id === 5) birdForage(f, out);
  if (id === 6) birdFly(f, out, 1.5);
  if (id === 7) birdFlock(f, out);
  if (id === 11) birdSilhouette(f, out);
  return out;
};
