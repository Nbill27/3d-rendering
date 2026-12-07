// CHAR_TRULEK: the Javan lapwing (Vanellus macropterus), drawn from code
// from wowo's definitive reference (1000521274_1_lvlx.png, bird facing
// RIGHT, two panels: close-up + wide marsh). Reference mapping: BLACK head
// and neck with a small spiky crest tuft at the back of the crown, PALE
// CREAM almond wattle in front of the eye at the beak base, LONG black
// pointed beak slightly downcurved, black breast, GREY-BROWN back and wings
// with scalloped feather arcs, WHITE belly, WHITE tail with a BROAD BLACK
// BAND and white tip, LONG BRIGHT GOLDEN-YELLOW legs with three forward
// toes and black claws. Ricks style: big head, thick black ink outline,
// flat painted fills, minimal face (one dark eye with a white glint, no
// nose), mostly still poses. Design space 600 x 1000, feet at y 975, like
// bodyFront in toon.ts, so the bird fills 85-90 percent of the canvas
// height and the cast.ts BODY billboard (600 x 1000 units, SU 0.00216)
// carries it at scale 1.
import { Pen } from "./toon";
import { flapModel } from "./story";

type P2 = [number, number];

export const BIRD_HEAD_BLACK = "#20242A";
// Batch 4 fix 2026-12-07: the wattle was #F5E6A8 (linear lum ~0.82 after
// cardShade), far above the BloomEffect threshold 0.55, so it bloomed into
// a glowing hexagon. #C2B674 renders at linear lum ~0.48 (cardShade tint
// + gain included), safely below the threshold, so the wattle stays a
// small flat pale almond with NO bloom. Same colour everywhere (side,
// front, face, fly) so the bird reads as one bird.
export const BIRD_WATTLE = "#C2B674";
// Batch 4 fix: crest spikes were drawn in BIRD_HEAD_BLACK, invisible on
// the black head. A warm tan (#C8B898, linear lum ~0.49, below the bloom
// threshold) so the tuft reads against the black crown.
export const BIRD_CREST = "#C8B898";
export const BIRD_BEAK = "#20242A";
export const BIRD_WING = "#8A7A66";
export const BIRD_WING_DARK = "#6E604E";
export const BIRD_FLIGHT = "#33302B";
export const BIRD_BELLY = "#F5F2EA";
export const BIRD_BREAST = "#20242A";
export const BIRD_LEG = "#F2B81D";
export const BIRD_LEG_FAR = "#C9A92C";
export const BIRD_TAIL = "#2E2A26";
export const BIRD_TAIL_WHITE = "#F5F2EA";
export const BIRD_EYE = "#141414";
export const BIRD_IRIS = "#C08A2E";
export const BIRD_BELLY_FRONT = "#D8D2C4";

export type BirdPose = "stand" | "look" | "wade" | "forageSearch" | "forageDip" | "crouch" | "walkA" | "walkB";

/** Ricks fix item 7: the bird finally has an expression system, two states
 *  so a mid-shot snap reads. "alert": head up, eye open. "down": the head
 *  dips (head, beak, eye, wattle all shift down) and the eye half-lids, so
 *  the bird looks down at the water. cast.ts flips the state mid-shot. */
export type BirdExpr = "alert" | "down";

export const BIRD_RIM = "#E8D9B0";

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const norm = (a: P2): P2 => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp2 = (a: P2, b: P2, t: number): P2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const lerpPts = (a: P2[], b: P2[], t: number): P2[] => a.map((q, i) => lerp2(q, b[i], t));
const rad = (d: number) => (d * Math.PI) / 180;
/** rotate one point about a pivot (screen coords: positive angle = clockwise on screen) */
const rotPt = (q: P2, a: number, c: P2): P2 => {
  const co = Math.cos(a), si = Math.sin(a), dx = q[0] - c[0], dy = q[1] - c[1];
  return [c[0] + dx * co - dy * si, c[1] + dx * si + dy * co];
};
const rotPtsArr = (pts: P2[], aDeg: number, c: P2): P2[] => pts.map((q) => rotPt(q, rad(aDeg), c));

/** pointed black beak: tip plus a base straddling the head edge, half width 14 (slim, like the reference) */
const beak = (p: Pen, head: P2, tip: P2) => {
  const d = norm(sub(tip, head));
  const bc: P2 = [head[0] + d[0] * 58, head[1] + d[1] * 58];
  const n: P2 = [-d[1], d[0]];
  p.poly([tip, [bc[0] + n[0] * 14, bc[1] + n[1] * 14], [bc[0] - n[0] * 14, bc[1] - n[1] * 14]], BIRD_BEAK, 8);
};

/** one dark eye with a white glint (the reference eye: no yellow ring,
 *  a large dark eye with a white highlight, offset up-left) */
const birdEye = (p: Pen, e: P2, r = 15) => {
  p.dot(e[0], e[1], r, BIRD_EYE);
  p.dot(e[0] - r * 0.35, e[1] - r * 0.35, Math.round(r * 0.35), "#FFFFFF");
};

/** close-up eye per the plate and specimen: a thin amber iris ring around
 *  a large dark pupil, with a white glint. The dark pupil is clearly
 *  bigger than the glint, so the eye reads as dark at distance. Batch 5
 *  fix 2026-12-07: pupil ratio 0.68 -> 0.8, so the face-view eye reads as
 *  a dark pupil disc with a white glint dot, not a thin amber ring. */
const birdEyeAmber = (p: Pen, e: P2, r = 36) => {
  p.dot(e[0], e[1], r, BIRD_IRIS);
  p.dot(e[0], e[1], Math.round(r * 0.8), BIRD_EYE);
  p.dot(e[0] - r * 0.3, e[1] - r * 0.3, Math.round(r * 0.24), "#FFFFFF");
};

/** crest tuft: 3 small spiky triangles at the back-top of the crown
 *  (back = up-left when the bird faces right), like the reference tuft.
 *  Offsets are relative to the head centre, so every pose gets its tuft.
 *  Batch 5 fix 2026-12-07: the spikes are drawn with NO outline (ol 0)
 *  and LONGER (tips to hy-95..-114, clearly above the crown). The batch 4
 *  code claimed pale tan spikes but used ol 6 in INK (#241726), and the
 *  thick dark-plum outline swallowed the pale fill on the small
 *  (18-28 unit) triangles, so the render showed dark-red spikes. With
 *  ol 0 the pale #C8B898 fill is what renders. */
const crest = (p: Pen, head: P2, col: string = BIRD_CREST) => {
  const [hx, hy] = head;
  p.poly([[hx - 67, hy - 50], [hx - 88, hy - 95], [hx - 57, hy - 56]], col, 0);
  p.poly([[hx - 51, hy - 58], [hx - 66, hy - 108], [hx - 43, hy - 62]], col, 0);
  p.poly([[hx - 35, hy - 62], [hx - 44, hy - 114], [hx - 27, hy - 66]], col, 0);
};

// ---------------- side view ----------------
// Plump horizontal body, head up on a black neck, long bright yellow legs.
// The bird faces RIGHT, like wowo's definitive reference. The body is one
// outlined blob; belly, breast, wing panel, rump and undertail are flat
// patches clipped inside it, then the outline is re-stroked so the body
// reads as a single shape, not stacked ellipses.
const BODY_PTS: P2[] = [
  [352, 402], [318, 378], [250, 370], [170, 376], [108, 398], [78, 438],
  [92, 498], [128, 544], [198, 566], [278, 566], [328, 542], [354, 484], [358, 432],
];

const shift = (pts: P2[], dy: number): P2[] => pts.map(([x, y]) => [x, y + dy] as P2);

// Black claw dots at the toe tips (the reference feet end in black claws).
const claws = (p: Pen, toes: [P2, P2][]) => {
  for (const [, tip] of toes) p.dot(tip[0], tip[1], 4, BIRD_EYE);
};

/** Leg geometry as data, so walk and peck can lerp the joints instead of
 *  snapping between static poses. far = the far (left, darker) leg,
 *  near = the near (right, bright) leg. Each leg is a 3 point polyline
 *  [hip, knee, ankle] plus toe segments starting at the ankle. */
type LegGeom = { far: P2[]; farToes: [P2, P2][]; near: P2[]; nearToes: [P2, P2][] };

const STAND_LEGS: LegGeom = {
  far: [[262, 545], [252, 720], [242, 962]],
  farToes: [[[242, 962], [278, 974]], [[242, 962], [255, 978]], [[242, 962], [232, 978]], [[242, 962], [218, 970]]],
  near: [[302, 545], [312, 720], [324, 962]],
  nearToes: [[[324, 962], [362, 972]], [[324, 962], [338, 980]], [[324, 962], [312, 980]], [[324, 962], [300, 970]]],
};
const WADE_LEGS: LegGeom = {
  far: [[262, 545], [252, 720], [242, 962]],
  farToes: [[[242, 962], [278, 974]], [[242, 962], [255, 978]], [[242, 962], [232, 978]], [[242, 962], [218, 970]]],
  near: [[302, 545], [270, 640], [282, 830]],
  nearToes: [[[282, 830], [308, 852]], [[282, 830], [288, 858]], [[282, 830], [268, 852]]],
};
const CROUCH_LEGS: LegGeom = {
  far: [[262, 620], [238, 800], [244, 962]],
  farToes: [[[244, 962], [278, 974]], [[244, 962], [256, 978]], [[244, 962], [234, 978]]],
  near: [[304, 620], [338, 800], [326, 962]],
  nearToes: [[[326, 962], [362, 972]], [[326, 962], [338, 980]], [[326, 962], [314, 980]], [[326, 962], [302, 970]]],
};
/** forage legs (B05v2, wowo 2026-12-07 15:08): the body is lowered
 *  150 units (bodyDy 150), so the hips sit at y 695 (inside the lowered
 *  body, bottom y 716) and the knees bend, feet still planted at y 962.
 *  The bird crouches in the shallows like a real foraging lapwing; the
 *  legs are SHORTER (hip 695 -> ankle 962) because the body is low, not
 *  because the bird is small. */
const FORAGE_LEGS: LegGeom = {
  far: [[262, 695], [236, 820], [244, 962]],
  farToes: [[[244, 962], [278, 974]], [[244, 962], [256, 978]], [[244, 962], [234, 978]]],
  near: [[304, 695], [340, 820], [326, 962]],
  nearToes: [[[326, 962], [362, 972]], [[326, 962], [338, 980]], [[326, 962], [314, 980]], [[326, 962], [302, 970]]],
};
/** walkA: far (left) leg forward and planted straight, near (right) leg
 *  back and lifted, knee bent, foot tucked. Per walk-fukudaya.jpg: one
 *  leg planted, the other lifted with the knee bent, body leaning forward. */
const WALK_A_LEGS: LegGeom = {
  far: [[262, 545], [288, 720], [332, 962]],
  farToes: [[[332, 962], [370, 972]], [[332, 962], [346, 980]], [[332, 962], [320, 980]], [[332, 962], [308, 970]]],
  near: [[302, 545], [262, 690], [238, 838]],
  nearToes: [[[238, 838], [264, 860]], [[238, 838], [244, 866]], [[238, 838], [224, 860]], [[238, 838], [214, 850]]],
};
/** walkB: the mirror of walkA. Near (right) leg forward and planted
 *  straight, far (left) leg back and lifted, knee bent, foot tucked. */
const WALK_B_LEGS: LegGeom = {
  far: [[262, 545], [238, 690], [212, 838]],
  farToes: [[[212, 838], [238, 860]], [[212, 838], [218, 866]], [[212, 838], [198, 860]], [[212, 838], [188, 850]]],
  near: [[302, 545], [330, 720], [372, 962]],
  nearToes: [[[372, 962], [410, 972]], [[372, 962], [386, 980]], [[372, 962], [360, 980]], [[372, 962], [348, 970]]],
};
const lerpLegs = (a: LegGeom, b: LegGeom, t: number): LegGeom => {
  const lerpToes = (ta: [P2, P2][], tb: [P2, P2][]): [P2, P2][] =>
    ta.map(([s, e], i) => {
      const bs = tb[i] ? tb[i][0] : s, be = tb[i] ? tb[i][1] : e;
      return [lerp2(s, bs, t), lerp2(e, be, t)] as [P2, P2];
    });
  return {
    far: lerpPts(a.far, b.far, t),
    farToes: lerpToes(a.farToes, b.farToes),
    near: lerpPts(a.near, b.near, t),
    nearToes: lerpToes(a.nearToes, b.nearToes),
  };
};

const drawLegsGeom = (p: Pen, lg: LegGeom) => {
  p.line(lg.far, BIRD_LEG_FAR, 11);
  for (const t of lg.farToes) p.line(t, BIRD_LEG_FAR, 7);
  claws(p, lg.farToes);
  p.line(lg.near, BIRD_LEG, 12);
  for (const t of lg.nearToes) p.line(t, BIRD_LEG, 7);
  claws(p, lg.nearToes);
};

const LEGS_BY_KIND: Record<"stand" | "wade" | "crouch" | "forage" | "walkA" | "walkB", LegGeom> = {
  stand: STAND_LEGS, wade: WADE_LEGS, crouch: CROUCH_LEGS, forage: FORAGE_LEGS, walkA: WALK_A_LEGS, walkB: WALK_B_LEGS,
};

const drawLegs = (p: Pen, kind: "stand" | "wade" | "crouch" | "forage" | "walkA" | "walkB") => {
  drawLegsGeom(p, LEGS_BY_KIND[kind]);
};

type SideGeom = {
  head: P2; beakTip: P2; eye: P2; wattle: P2[]; neck: P2[];
  bodyDy: number; legs: "stand" | "wade" | "crouch" | "forage" | "walkA" | "walkB";
};

/** lerp a whole side-view pose: head, beak, eye, wattle and neck all move
 *  smoothly, so walk and peck are arcs, not snaps. */
const lerpGeom = (a: SideGeom, b: SideGeom, t: number): SideGeom => ({
  head: lerp2(a.head, b.head, t),
  beakTip: lerp2(a.beakTip, b.beakTip, t),
  eye: lerp2(a.eye, b.eye, t),
  wattle: lerpPts(a.wattle, b.wattle, t),
  neck: lerpPts(a.neck, b.neck, t),
  bodyDy: lerp(a.bodyDy, b.bodyDy, t),
  legs: t < 0.5 ? a.legs : b.legs,
});

const SIDE_GEOM: Record<BirdPose, SideGeom> = {
  // head up, beak level, the hook pose (S01, S06). The beak is long
  // (tip ~55 past the head edge, like the reference) and the wattle is
  // a compact pale almond in front of the eye at the beak base.
  stand: {
    head: [385, 190], beakTip: [520, 206], eye: [414, 172],
    wattle: [[440, 180], [465, 198], [443, 218], [424, 200]],
    neck: [[348, 408], [372, 320], [386, 248]], bodyDy: 0, legs: "stand",
  },
  // head turned back over the shoulder, scanning the empty marsh (S03)
  look: {
    head: [338, 176], beakTip: [473, 145], eye: [364, 158],
    wattle: [[390, 144], [414, 156], [400, 180], [382, 164]],
    neck: [[348, 408], [308, 310], [342, 232]], bodyDy: 0, legs: "stand",
  },
  // one leg lifted, stepping through shallow water (S05)
  wade: {
    head: [385, 190], beakTip: [520, 206], eye: [414, 172],
    wattle: [[440, 180], [465, 198], [443, 218], [424, 200]],
    neck: [[348, 408], [372, 320], [386, 248]], bodyDy: 0, legs: "wade",
  },
  // B05v2 (wowo 2026-12-07 15:08, "masa nunduknya aneh"): the deep peck
  // pose is RETIRED. It failed twice because the head had to drop 1.6 m
  // from stand height to the water on a nearly VERTICAL neck, so the head
  // hung below the body like a ball on a string and the beak never read
  // as touching the water. The new scene is a bird HALF-HIDDEN in the
  // reeds, foraging from a LOW crouched body (bodyDy 150, body top
  // ~0.98 m, not 1.31 m): the neck arcs DIAGONALLY down-forward at ~45
  // degrees, the head stays FORWARD of the body front (x 500-520, not
  // 420), and the beak reaches the water at the END of a smooth arc.
  // The two ends of the dip cycle: "search" (head up-forward, beak
  // angled down at the water, head world y ~0.72 m) and "dip" (head
  // down-forward, beak tip at the flood surface, canvas y 945, world y
  // ~0.065 m, head world y ~0.42 m). drawBirdForage lerps between them,
  // so the bird dips and lifts slowly instead of snapping. The body
  // stays LEVEL and LOW the whole shot (bodyDy 150 in both, legs
  // FORAGE_LEGS with bent knees, feet planted), so only the head and
  // neck move, like a real foraging lapwing.
  // forageSearch: head up-forward, beak angled down toward the water
  forageSearch: {
    head: [500, 640], beakTip: [620, 780], eye: [515, 620],
    wattle: [[528, 662], [552, 674], [546, 696], [524, 686]],
    neck: [[350, 555], [430, 600], [490, 620]], bodyDy: 150, legs: "forage",
  },
  // forageDip: head down-forward at the water, beak tip touching it
  forageDip: {
    head: [520, 780], beakTip: [650, 945], eye: [535, 760],
    wattle: [[548, 808], [572, 818], [560, 842], [540, 830]],
    neck: [[350, 555], [450, 660], [510, 740]], bodyDy: 150, legs: "forage",
  },
  // body lowered, head tucked, half hidden by the reeds (S07)
  crouch: {
    head: [372, 298], beakTip: [505, 304], eye: [400, 280],
    wattle: [[448, 276], [472, 290], [456, 312], [438, 296]],
    neck: [[342, 478], [360, 380], [370, 352]], bodyDy: 75, legs: "crouch",
  },
  // walkA: mid-stride, far leg forward and planted, near leg back and
  // lifted, head bobbed forward. The mirror of walkB; drawBirdWalk lerps
  // between the two, so the walk is a cycle, not a slide.
  walkA: {
    head: [392, 186], beakTip: [527, 202], eye: [421, 168],
    wattle: [[447, 176], [472, 194], [450, 214], [431, 196]],
    neck: [[348, 408], [374, 318], [392, 244]], bodyDy: 0, legs: "walkA",
  },
  // walkB: mid-stride, near leg forward and planted, far leg back and lifted.
  walkB: {
    head: [378, 194], beakTip: [513, 210], eye: [407, 176],
    wattle: [[433, 184], [458, 202], [436, 222], [417, 204]],
    neck: [[348, 408], [370, 322], [380, 252]], bodyDy: 0, legs: "walkB",
  },
};

/** Feet base pivot for body tilt: the body rotates about the feet, so the
 *  legs stay planted while the body leans. Screen coords: a positive angle
 *  leans the body forward (head toward the right, tail up). */
const FEET_PIVOT: P2 = [300, 975];

type SideOpts = { bodyDyExtra?: number; bodyRotDeg?: number; tailLiftDeg?: number; legsOverride?: LegGeom; neckTaper?: boolean };

/** tapered feathered neck: a polygon that widens from the head (22) to
 *  the body (32), with feather scallop arcs across it. Used only by
 *  the peck pose (batch 6 fix 2026-12-07): the uniform 52-wide line
 *  read as a smooth black column, detached from the body, while the
 *  head hung below it like a ball on a stick. */
const drawNeckTapered = (p: Pen, neck: P2[]) => {
  const hw = [32, 26, 22];
  const left: P2[] = [], right: P2[] = [];
  for (let i = 0; i < 3; i++) {
    const c = neck[i];
    const next = neck[Math.min(2, i + 1)], prev = neck[Math.max(0, i - 1)];
    const d = norm(sub(next, prev));
    const n: P2 = [-d[1], d[0]];
    left.push([c[0] + n[0] * hw[i], c[1] + n[1] * hw[i]]);
    right.push([c[0] - n[0] * hw[i], c[1] - n[1] * hw[i]]);
  }
  p.poly([...left, ...right.reverse()], BIRD_HEAD_BLACK, 8);
  // feather scallops across the neck, perpendicular to its direction
  for (let i = 0; i < 3; i++) {
    const c = neck[i];
    const next = neck[Math.min(2, i + 1)], prev = neck[Math.max(0, i - 1)];
    const d = norm(sub(next, prev));
    const n: P2 = [-d[1], d[0]];
    const w = hw[i] - 6;
    p.stroke([[c[0] - n[0] * w, c[1] - n[1] * w], [c[0] + n[0] * w, c[1] + n[1] * w]], 4, BIRD_FLIGHT);
  }
};

/** shared side-view renderer. bodyRotDeg tilts the body, belly, breast,
 *  wing and tail together about the feet pivot; tailLiftDeg raises the tail
 *  tip about the tail base on top of that. Head, neck, legs and eye are
 *  drawn from the pose geometry, so a tilt never detaches the head. */
const drawBirdSideGeom = (p: Pen, g: SideGeom, expr: BirdExpr, opts: SideOpts = {}) => {
  const dy = expr === "down" ? 14 : 0;
  const head: P2 = [g.head[0], g.head[1] + dy];
  const eye: P2 = [g.eye[0], g.eye[1] + dy];
  const beakTip: P2 = [g.beakTip[0], g.beakTip[1] + dy * 0.6];
  const wattle: P2[] = g.wattle.map(([x, y]) => [x, y + dy] as P2);
  const bodyDy = g.bodyDy + (opts.bodyDyExtra || 0);
  const rotDeg = opts.bodyRotDeg || 0;
  const rotBody = (pts: P2[]): P2[] => rotPtsArr(shift(pts, bodyDy), rotDeg, FEET_PIVOT);
  const rotPtBody = (q: P2): P2 => rotPt([q[0], q[1] + bodyDy], rad(rotDeg), FEET_PIVOT);
  if (opts.legsOverride) drawLegsGeom(p, opts.legsOverride);
  else drawLegs(p, g.legs);
  // tail: WHITE, pointing left and slightly down, base tucked under the
  // body; a BROAD BLACK BAND across it with a white tip beyond, like the
  // reference (white tail, black band, white tip). Tail lift rotates the
  // tail about its base before the body tilt is applied.
  const tailBase: P2 = [100, 440 + bodyDy];
  const liftTail = (pts: P2[]): P2[] => {
    const lifted = opts.tailLiftDeg ? pts.map((q) => rotPt([q[0], q[1] + bodyDy], rad(opts.tailLiftDeg || 0), tailBase)) : shift(pts, bodyDy);
    return rotPtsArr(lifted, rotDeg, FEET_PIVOT);
  };
  p.poly(liftTail([[102, 418], [36, 440], [26, 466], [96, 466]]), BIRD_TAIL_WHITE, 8);
  p.poly(liftTail([[74, 426], [52, 434], [46, 466], [68, 466]]), BIRD_TAIL, 0);
  // body: one outlined blob, flat patches clipped inside
  const body = rotBody(BODY_PTS);
  p.poly(body, BIRD_WING, 12);
  p.clip(body, () => {
    const belly: P2 = rotPtBody([270, 522]);
    p.ell(belly[0], belly[1], 118, 50, BIRD_BELLY, 0);
    const breast: P2 = rotPtBody([332, 468]);
    p.ell(breast[0], breast[1], 56, 62, BIRD_BREAST, 0);
    const wingDark: P2 = rotPtBody([202, 452]);
    p.ell(wingDark[0], wingDark[1], 128, 62, BIRD_WING_DARK, 0);
    const rump: P2 = rotPtBody([108, 468]);
    p.ell(rump[0], rump[1], 32, 22, BIRD_BELLY, 0);
    p.poly(rotBody([[132, 528], [90, 498], [84, 530], [118, 556]]), BIRD_TAIL_WHITE, 0);
    // wing scallops: two rows of layered arcs, so the grey-brown wing
    // reads as overlapping feathers, like the reference.
    for (const [x0, y0] of [[270, 420], [240, 432], [208, 444], [260, 452], [230, 464], [198, 476]] as P2[]) {
      const a: P2 = rotPtBody([x0, y0]), b: P2 = rotPtBody([x0 - 60, y0 + 16]);
      p.stroke([a, b], 5, BIRD_FLIGHT);
    }
  });
  p.poly(body, null, 12);
  // neck: thick black line with an ink rim, from the body front up to the head.
  // Batch 6 fix: the peck pose uses a TAPERED feathered neck (a polygon
  // that widens toward the body, with feather scallops), because the
  // uniform 52-wide line read as a smooth black column detached from the
  // body. Other poses keep the line.
  if (opts.neckTaper) drawNeckTapered(p, g.neck);
  else p.line(g.neck, BIRD_HEAD_BLACK, 52);
  // head: big black round head (slightly wider than tall, not a sphere),
  // crest tuft at the back of the crown, long beak, pale wattle, dark eye
  // with a white glint
  p.ell(head[0], head[1], 84, 72, BIRD_HEAD_BLACK, 12);
  crest(p, head);
  // Ricks fix item 3: a pale rim arc on the sun side of the head (sun az
  // 75-100 is screen right), so the black head separates from the dark
  // treeline behind it instead of fading into it. Thinned 7 -> 5: the
  // batch 1 S02 read flagged the rim as too thick/neon.
  p.arc(head[0], head[1], 88, 76, -75, 55, 5, BIRD_RIM);
  beak(p, head, beakTip);
  p.poly(wattle, BIRD_WATTLE, 0);
  birdEye(p, eye);
  if (expr === "down") p.stroke([[eye[0] - 15, eye[1] - 8], [eye[0] + 15, eye[1] - 8]], 9);
};

/** side view facing right, like the reference. Head top y ~100 (crest),
 *  feet y ~980: the bird fills about 86 percent of the canvas height. */
export const drawBirdSide = (p: Pen, pose: BirdPose, expr: BirdExpr = "alert") => {
  const walk = pose === "walkA" || pose === "walkB";
  drawBirdSideGeom(p, SIDE_GEOM[pose], expr, walk ? { bodyRotDeg: 4, tailLiftDeg: 6 } : {});
};

/** Walk cycle driver. phase 0..1 is the lerp factor between walkA and
 *  walkB: every leg joint, the head, beak, eye, wattle and neck are lerped
 *  point by point, so the stride is a smooth arc, not a snap. Body bob is
 *  sin(phase * 2PI) * 6 units vertical; the head bobs forward with the
 *  stride and the tail tip follows the bob. cast.ts drives phase from
 *  walkPhase(f). lookT 0..1 (retention micro-loop, 2026-12-07 14:00)
 *  blends ONLY the head, beak, eye, wattle and neck toward the "look"
 *  pose (head turned back over the shoulder), so the bird does a quick
 *  head-turn snap while the body and legs keep walking. The body and
 *  legs are never touched by lookT, so the stride never pops. */
export const drawBirdWalk = (p: Pen, phase: number, lookT = 0) => {
  const t = clamp01(phase);
  const bob = Math.sin(phase * Math.PI * 2) * 6;
  const headBob = Math.sin(phase * Math.PI * 2) * 12;
  const g = lerpGeom(SIDE_GEOM.walkA, SIDE_GEOM.walkB, t);
  const lt = clamp01(lookT);
  const look = SIDE_GEOM.look;
  const shifted: SideGeom = {
    ...g,
    head: lerp2([g.head[0] + headBob, g.head[1]], look.head, lt),
    beakTip: lerp2([g.beakTip[0] + headBob, g.beakTip[1]], look.beakTip, lt),
    eye: lerp2([g.eye[0] + headBob, g.eye[1]], look.eye, lt),
    wattle: g.wattle.map(([x, y], i) => lerp2([x + headBob, y], look.wattle[i], lt) as P2),
    neck: g.neck.map(([x, y], i) => lerp2([x + headBob * 0.6, y], look.neck[i], lt) as P2),
  };
  drawBirdSideGeom(p, shifted, "alert", {
    bodyDyExtra: bob,
    bodyRotDeg: 4,
    tailLiftDeg: 6,
    legsOverride: lerpLegs(WALK_A_LEGS, WALK_B_LEGS, t),
  });
};

/** Forage dip driver (B05v2, wowo 2026-12-07 15:08, replaces the retired
 *  drawBirdPeck). k 0..1 lerps head, neck, beak, eye and wattle point by
 *  point between the forageSearch pose (head up-forward, beak angled
 *  down at the water) and the forageDip pose (head down-forward, beak
 *  tip touching the flood surface). The body stays LOW and LEVEL the
 *  whole shot (bodyDy 150 in both poses, FORAGE_LEGS with bent knees,
 *  feet planted), so only the head and neck move, like a real foraging
 *  lapwing: no body tilt, no tail flag, no lifted leg. The neck is
 *  TAPERED and feathered (neckTaper), so the head visibly connects to
 *  the body along a diagonal arc, never a vertical column. cast.ts
 *  drives k from foragePhase(f) (cosine ease, k = 1 at f540, the
 *  mid-shot still, so the still catches the beak at the water). */
export const drawBirdForage = (p: Pen, k: number) => {
  const t = clamp01(k);
  const g = lerpGeom(SIDE_GEOM.forageSearch, SIDE_GEOM.forageDip, t);
  drawBirdSideGeom(p, g, "alert", {
    neckTaper: true,
  });
};

/** Flying bird, 1000 x 600 landscape design space, bird centred and facing
 *  RIGHT, body horizontal. Per fly-birdguides.webp: wings fully spread and
 *  broad, white underwing with black primaries, body horizontal, head
 *  forward, tail fanned with the black band, legs trailing straight back.
 *  flap 0..1 is one full flap cycle, driven by story.ts flapModel (batch
 *  9 fix 2026-12-07, wowo: B06 read as SWIMMING): a fast powerful
 *  downstroke with wings fully spread, then a slow recovery upstroke
 *  with the wings FOLDED (primaries tuck), so the two halves of the beat
 *  look different instead of mirror images. The wings are drawn pointing
 *  up from the shoulder and rotated about the shoulder with Pen.rot
 *  through the flap arc, so the flap is a real rotation, not a pose
 *  swap. At full spread (flap 0) both wingtips point up, y ~30 and
 *  y ~78, and the body plus tail spans about 70 percent of the 1000
 *  width. The body bob + pitch live in cast.ts
 *  (flapModel bob/pitch on the Place), not in this drawing. */
export const drawBirdFly = (p: Pen, flap: number) => {
  const m = flapModel(flap);
  const wingAngle = (1 - m.wing) * Math.PI;
  const shoulder: P2 = [480, 295];
  // broad fan wing, drawn pointing up from the shoulder: wide base, long
  // primary fingers at the tip. Rotating it about the shoulder swings the
  // tip from up (flap 0 and 1, wingAngle 0) down past horizontal (flap
  // 0.5, wingAngle PI).
  const wingPts: P2[] = [
    [452, 302], [428, 200], [404, 108], [424, 48], [462, 30], [496, 96],
    [534, 44], [560, 108], [548, 206], [522, 300],
  ];
  const drawWing = (scale: number, angle: number, upper: string) => {
    const s = (q: P2): P2 => [shoulder[0] + (q[0] - shoulder[0]) * scale, shoulder[1] + (q[1] - shoulder[1]) * scale];
    p.rot = [angle, shoulder[0], shoulder[1]];
    p.poly(wingPts.map(s), upper, 10);
    // Batch 5 fix 2026-12-07: the white underwing panel is REMOVED. It
    // was a flat white rectangle on the up wing that read as a pasted
    // card in the batch 4 still (B06). The wing is now one flat
    // grey-brown shape with black primary fingers and scallop arcs.
    // black primary fingers at the tip
    p.poly(([[424, 48], [462, 30], [470, 84], [440, 92]] as P2[]).map(s), BIRD_TAIL, 0);
    p.poly(([[496, 96], [534, 44], [542, 96], [514, 108]] as P2[]).map(s), BIRD_TAIL, 0);
    p.poly(([[534, 44], [560, 108], [548, 140], [530, 100]] as P2[]).map(s), BIRD_TAIL, 0);
    // scallop arcs on the upperwing
    for (const [x0, y0] of [[470, 180], [480, 220], [460, 240]] as P2[]) {
      const a = s([x0, y0]), b = s([x0 - 44, y0 + 14]);
      p.stroke([a, b], 4, BIRD_FLIGHT);
    }
    p.rot = null;
  };
  // far wing first, behind the body, slightly smaller and trailing the
  // near wing by 0.35 rad in the SAME direction. Batch 10 fix 2026-12-07
  // (wowo 17:53, "masih kayaa berenang"): the batch 5 far wing was drawn
  // at wingAngle + PI (OPPOSITE direction), so at every flap phase one
  // wing pointed up while the other pointed down, a rotating cross, the
  // exact freestyle-swimming stroke wowo kept seeing. A real bird flaps
  // BOTH wings together. The old 0.15 rad offset hid behind the near wing
  // (batch 4 showed only ONE wing), so the offset is 0.35 rad instead:
  // the far tip stays 69-94 canvas units clear of the near tip at every
  // one of the 8 quantized flap steps (measured), so it always peeks out
  // as a second, darker wing. A phase lag was rejected: it converges to
  // ~4 deg at the flap extremes, hiding the far wing again exactly at
  // the f675 hero pose. No lag, no camera change, no body-bob change.
  // Batch 9: both wings fold with m.fold on the upstroke (primaries
  // tuck), so the upstroke reads as a recovery, not a second downstroke.
  drawWing(0.85 * m.fold, wingAngle + 0.35, BIRD_WING_DARK);
  // tail fanned: white, pointing left, broad black band, white tip beyond
  p.poly([[372, 282], [238, 258], [208, 288], [224, 318], [250, 326], [372, 322]], BIRD_TAIL_WHITE, 8);
  p.poly([[306, 268], [262, 262], [248, 296], [258, 318], [296, 314]], BIRD_TAIL, 0);
  // legs trailing straight back, yellow, toes tucked
  p.line([[420, 336], [330, 352], [282, 360]], BIRD_LEG, 10);
  p.line([[282, 360], [306, 368]], BIRD_LEG, 6);
  p.line([[282, 360], [296, 374]], BIRD_LEG, 6);
  p.line([[410, 344], [326, 362], [284, 372]], BIRD_LEG_FAR, 9);
  p.line([[284, 372], [306, 380]], BIRD_LEG_FAR, 6);
  // body: one horizontal outlined blob, black breast, white belly, wing root
  const flyBody: P2[] = [
    [648, 288], [606, 260], [522, 250], [432, 256], [372, 274], [350, 300],
    [378, 330], [448, 346], [542, 342], [612, 326], [652, 306],
  ];
  p.poly(flyBody, BIRD_WING, 10);
  p.clip(flyBody, () => {
    p.ell(600, 312, 58, 40, BIRD_BREAST, 0);
    p.ell(500, 322, 96, 34, "#F5F2EA", 0);
    p.ell(470, 288, 104, 44, BIRD_WING_DARK, 0);
  });
  p.poly(flyBody, null, 10);
  // head forward at the front of the body: black, crest tuft, long beak,
  // small pale wattle, dark eye with glint
  const flyHead: P2 = [668, 268];
  p.ell(flyHead[0], flyHead[1], 52, 46, BIRD_HEAD_BLACK, 10);
  p.poly([[628, 232], [614, 210], [634, 226]], BIRD_CREST, 0);
  p.poly([[642, 224], [634, 200], [652, 220]], BIRD_CREST, 0);
  p.arc(flyHead[0], flyHead[1], 55, 49, -75, 55, 4, BIRD_RIM);
  beak(p, flyHead, [752, 280]);
  p.poly([[700, 262], [716, 268], [712, 284], [696, 282]], BIRD_WATTLE, 0);
  birdEye(p, [682, 252], 11);
  // near wing last, in front of the body, full size, on the flap arc
  // (folded on the upstroke, batch 9)
  drawWing(m.fold, wingAngle, BIRD_WING);
};

/** Silhouette for the B11 sunset shot: the side-view stand bird as a PURE
 *  BLACK silhouette on the 600 x 1000 canvas, single fill #141414, no
 *  colours, no wattle, no eye, no rim, no leg colour. Same outline
 *  proportions as drawBirdSide stand, so it reads as the same bird. */
export const drawBirdSilhouette = (p: Pen) => {
  const SIL = "#141414";
  const g = SIDE_GEOM.stand;
  // legs in silhouette black, same joints as the stand pose, no ink rim
  p.line(STAND_LEGS.far, SIL, 11, false);
  for (const t of STAND_LEGS.farToes) p.line(t, SIL, 7, false);
  p.line(STAND_LEGS.near, SIL, 12, false);
  for (const t of STAND_LEGS.nearToes) p.line(t, SIL, 7, false);
  p.poly([[102, 418], [36, 440], [26, 466], [96, 466]], SIL, 0);
  p.poly(BODY_PTS, SIL, 0);
  p.line(g.neck, SIL, 52, false);
  p.ell(g.head[0], g.head[1], 84, 72, SIL, 0);
  crest(p, g.head, SIL);
  // beak: same slim triangle as beak(), in silhouette black
  const d = norm(sub(g.beakTip, g.head));
  const bc: P2 = [g.head[0] + d[0] * 58, g.head[1] + d[1] * 58];
  const n: P2 = [-d[1], d[0]];
  p.poly([g.beakTip, [bc[0] + n[0] * 14, bc[1] + n[1] * 14], [bc[0] - n[0] * 14, bc[1] - n[1] * 14]], SIL, 0);
};

// ---------------- front view (S04: the bird turns to camera) ----------------
// Symmetric: black head centre top, one pale wattle patch above a short
// dark beak nub, two dark eyes, dimmer belly with grey-brown wing panels
// on the sides, two thin yellow legs splayed.
export const drawBirdFront = (p: Pen) => {
  // legs first so the body covers their tops
  const leftToes: [P2, P2][] = [[[252, 962], [222, 972]], [[252, 962], [246, 980]], [[252, 962], [272, 978]]];
  p.line([[272, 650], [262, 800], [252, 962]], BIRD_LEG, 11);
  for (const t of leftToes) p.line(t, BIRD_LEG, 7);
  claws(p, leftToes);
  const rightToes: [P2, P2][] = [[[348, 962], [378, 972]], [[348, 962], [354, 980]], [[348, 962], [328, 978]]];
  p.line([[328, 650], [338, 800], [348, 962]], BIRD_LEG, 11);
  for (const t of rightToes) p.line(t, BIRD_LEG, 7);
  claws(p, rightToes);
  // body: one outlined blob, black chest + dimmer white belly + dark
  // grey-brown wing panels on the sides, clipped inside (the reference
  // breast is black, flowing down from the neck, not grey-brown). Belly
  // uses BIRD_BELLY_FRONT (#D8D2C4), not the brighter side belly, so it
  // does not blow out white at front-view distance. Batch 6 fix
  // 2026-12-07: #EDE8DC still blew out white in the B07 still, so the
  // front belly is dimmed to #D8D2C4.
  const body: P2[] = [[210, 470], [240, 430], [300, 420], [360, 430], [390, 470], [385, 540], [350, 600], [250, 600], [215, 540]];
  p.poly(body, BIRD_WING, 12);
  p.clip(body, () => {
    p.ell(300, 478, 72, 56, BIRD_HEAD_BLACK, 0);
    p.ell(300, 552, 96, 56, BIRD_BELLY_FRONT, 0);
    p.ell(226, 500, 38, 72, BIRD_WING_DARK, 0);
    p.ell(374, 500, 38, 72, BIRD_WING_DARK, 0);
    // wing scallops on the side panels, so the torso reads as a bird with
    // folded wings, not a plain white belly
    for (const [x0, y0] of [[226, 470], [226, 500], [226, 530]] as P2[])
      p.stroke([[x0 - 24, y0], [x0 + 24, y0]], 4, BIRD_FLIGHT);
    for (const [x0, y0] of [[374, 470], [374, 500], [374, 530]] as P2[])
      p.stroke([[x0 - 24, y0], [x0 + 24, y0]], 4, BIRD_FLIGHT);
  });
  p.poly(body, null, 12);
  // neck, head, one wattle patch, short dark beak, two dark eyes.
  // Batch 2 failed this face: two wattle patches read as a smiley, the
  // beak was a long down triangle, the eyes were white dots and the belly
  // blew out white. Now there is ONE pale wattle patch above the beak, a
  // SHORT dark beak nub pointing down, and DARK eyes with small glints.
  // Batch 4 fix: the wattle patch is bigger (48 x 54), the eyes are
  // r 20, the beak nub is longer and wider, and the crest is pale, so the
  // front face reads at 10-12 percent of frame height instead of two dots
  // and a nub.
  p.line([[300, 425], [300, 330]], BIRD_HEAD_BLACK, 46);
  p.ell(300, 220, 88, 86, BIRD_HEAD_BLACK, 12);
  // crest tuft at the top of the crown (small, centred, front view), pale
  // so it reads on the black head (black spikes were invisible). Batch 5
  // fix 2026-12-07: ol 6 -> 0, same as the side/face crest: the thick INK
  // outline swallowed the pale fill on these small triangles.
  p.poly([[288, 142], [282, 118], [296, 140]], BIRD_CREST, 0);
  p.poly([[312, 142], [318, 118], [304, 140]], BIRD_CREST, 0);
  p.arc(300, 220, 92, 90, -80, 50, 6, BIRD_RIM);
  // ONE wattle patch, centred above the beak, between and below the eyes
  p.poly([[300, 232], [324, 248], [320, 274], [300, 286], [280, 274], [276, 248]], BIRD_WATTLE, 0);
  // beak: a short dark nub pointing down from the bottom of the head,
  // clearly a beak, not a long triangle. It sits over the black neck, so
  // its two sloping edges get a thin pale rim, otherwise the black beak
  // would vanish into the black throat.
  // Batch 6 fix 2026-12-07: the batch 5 beak read as a small PALE NUB,
  // not a dark beak, because it was black-on-black (same #20242A as the
  // neck) and only the wattle above it showed. Now it is LONGER (tip
  // y 385, was 362) and NARROWER at the base (282-318, was 276-324, so
  // it is inset from the wattle's edges and reads as its own shape),
  // with a stronger pale rim (width 4) on both sloping edges, so the
  // dark beak shape reads against the black neck.
  p.poly([[300, 385], [282, 288], [318, 288]], BIRD_BEAK, 8);
  p.stroke([[282, 288], [300, 385]], 4, BIRD_RIM);
  p.stroke([[318, 288], [300, 385]], 4, BIRD_RIM);
  // eyes: DARK pupils with small white glints, large enough to read as
  // dark eyes at distance. Batch 5 fix 2026-12-07: the batch 4 eyes
  // (birdEye r 20, glint r 7) read as WHITE dots in the B07 still,
  // because the glint was a third of the pupil. Now the dark pupil is
  // drawn r 22 with a small r 4 glint, so the eye reads dark with a
  // glint, not white.
  // Batch 6 fix 2026-12-07: the batch 5 eyes STILL read as WHITE DOTS
  // in the enlarged crop, because the dark pupil (#141414) has almost
  // no contrast against the black head (#20242A), so only the white
  // glint showed. Now each eye gets an AMBER IRIS RING (r 26, #C08A2E)
  // around the dark pupil (r 22), so the eye reads as a dark eye with
  // a warm ring, and the glint stays r 4 (0.18 of the pupil).
  p.dot(264, 218, 26, BIRD_IRIS);
  p.dot(264, 218, 22, BIRD_EYE);
  p.dot(258, 212, 4, "#FFFFFF");
  p.dot(336, 218, 26, BIRD_IRIS);
  p.dot(336, 218, 22, BIRD_EYE);
  p.dot(330, 212, 4, "#FFFFFF");
};

// ---------------- face close-up (S02: dedicated canvas) ----------------
// The head alone fills the frame: elongated, head top y ~224 (22 percent),
// chin y ~356 (36 percent), 216 wide and 132 tall, so the head is about
// a third of the frame width at the B03 camera, with a visible neck and
// soft rounded shoulders below, like the plate and the specimen. Black
// head, pale wattle in front of the eye at the beak base, long black beak
// pointing RIGHT (like the reference), one dark eye with an amber iris
// ring and a white glint. Neck and shoulders fade out at the bottom of
// the canvas.
export const drawBirdFace = (p: Pen, blink = 0, expr: BirdExpr = "alert") => {
  // Batch 5 fix 2026-12-07 (the batch 4 head was 190x160, aspect 1.19,
  // still reading as a round ball in the batch 4 still, and the neck was
  // a straight black pedestal column with a flat tan oval for shoulders).
  // The new head is ELONGATED: 216 wide, 132 tall, aspect 1.64, centre
  // (270, 290), so it reads as a long bird head, not a ball. Head top
  // canvas y 224 -> world y 1.62 m; chin canvas y 356 -> world y 1.34 m;
  // beak tip canvas x 520 -> world x +0.475 m, ~82 percent of frame
  // width (inside). The neck TAPERS (top 252-308, bottom 228-332) and
  // flares into the shoulders, and the shoulders are a dark grey-brown
  // body mass (BIRD_WING_DARK) with a defined ink edge (ol 8), not a
  // flat tan oval.
  // Batch 6 fix 2026-12-07: the batch 5 neck STILL read as a straight
  // black pedestal column and the shoulders as a flat tan oval disc,
  // because the "taper" was a straight-sided quad with no feather
  // structure and the shoulders had no body/wing shape at all. Now the
  // neck is a real TAPERED, S-curved, feathered neck (a polygon that
  // widens from 48 under the chin to 136 where it meets the torso,
  // with feather scallop arcs across it and a pale rim on the sun
  // side), and the shoulders are a real TORSO: a grey-brown body mass
  // (BIRD_WING) with a black breast flowing down from the neck, a
  // darker wing panel with scallops on the right side, and a dimmer
  // white belly below, all clipped inside the body outline. The neck
  // is drawn first so the torso overlaps its base (the neck goes INTO
  // the body, not pasted on it). Eye, crest and wattle untouched.
  const neckPoly: P2[] = [[258, 356], [306, 356], [318, 480], [336, 600], [348, 660], [212, 660], [224, 600], [238, 480]];
  p.poly(neckPoly, BIRD_HEAD_BLACK, 8);
  // feather scallops across the neck, so it reads as feathers, not a
  // smooth black column
  for (const [x0, y0, x1] of [[255, 450, 305], [245, 530, 315], [230, 610, 330]] as [number, number, number][])
    p.stroke([[x0, y0], [x1, y0]], 4, BIRD_FLIGHT);
  // pale rim on the sun (right) side of the neck, so the black neck
  // separates from the dark background behind it
  p.stroke([[312, 400], [330, 580]], 4, BIRD_RIM);
  // torso: a rounded grey-brown body mass with a black breast, a wing
  // panel and a dimmer belly, clipped inside, like the side view
  const torso: P2[] = (() => {
    const pts: P2[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push([300 + 180 * Math.cos(a), 730 + 105 * Math.sin(a)] as P2);
    }
    return pts;
  })();
  p.poly(torso, BIRD_WING, 10);
  p.clip(torso, () => {
    // Batch 8 fix 2026-12-07 (wowo 15:31): the breast was a FREE ELLIPSE
    // (300,685, 90x55) that read as an unexplained dark stain floating on
    // the tan torso plate in the batch 6 still. It is now a BIB that flows
    // from the neck: its top edge is the neck-base width (x 232-330 at
    // y 648, overlapping the neck base at y 660, same colour #20242A so
    // the join is invisible) and it flares down to the torso, with two
    // feather scallop strokes across it, so it reads as the black breast
    // continuing down from the neck, not a separate oval. Wing panel and
    // belly unchanged (they read fine in the still).
    p.poly([[232, 648], [330, 648], [358, 690], [368, 730], [345, 758], [300, 768], [255, 758], [220, 728], [212, 688]], BIRD_BREAST, 0);
    for (const [x0, y0] of [[290, 700], [290, 735]] as P2[])
      p.stroke([[x0 - 42, y0], [x0 + 42, y0]], 4, BIRD_FLIGHT);
    p.ell(390, 730, 65, 75, BIRD_WING_DARK, 0);
    for (const [x0, y0] of [[390, 700], [390, 730], [390, 760]] as P2[])
      p.stroke([[x0 - 32, y0], [x0 + 32, y0]], 4, BIRD_FLIGHT);
    p.ell(270, 800, 100, 40, BIRD_BELLY_FRONT, 0);
  });
  p.poly(torso, null, 10);
  // head: elongated (216 wide, 132 tall), centre (270, 290).
  const head: P2 = [270, 290];
  p.ell(head[0], head[1], 108, 66, BIRD_HEAD_BLACK, 14);
  // crest tuft in a visible pale colour (default BIRD_CREST) at the
  // back-top of the crown; the old black spikes were invisible on black.
  // Batch 5: crest() now draws with ol 0 and longer spikes (see above),
  // so the pale tuft actually renders instead of dark-red dashes.
  crest(p, head);
  // pale rim arc on the sun side, scaled to the new head, so the black
  // head separates from the dark background behind it.
  p.arc(head[0], head[1], 112, 70, -80, 50, 5, BIRD_RIM);
  // beak: LONG and slim, pointing right, tip (520, 305); base centre
  // ~105 units from the head centre along the tip direction, half width
  // 12, so the bill reads as a long pointed beak, not a spike.
  const tip: P2 = [520, 305];
  const d = norm(sub(tip, head));
  const bc: P2 = [head[0] + d[0] * 105, head[1] + d[1] * 105];
  const n: P2 = [-d[1], d[0]];
  p.poly([tip, [bc[0] + n[0] * 12, bc[1] + n[1] * 12], [bc[0] - n[0] * 12, bc[1] - n[1] * 12]], BIRD_BEAK, 10);
  // wattle: ONE small flat pale almond at the beak base in front of the
  // eye (~36 x 22 units), colour BIRD_WATTLE (#C2B674, linear lum ~0.48,
  // below the bloom threshold 0.55), thin dark outline, NO bloom.
  p.poly([[368, 288], [392, 292], [402, 304], [392, 314], [370, 312], [362, 300]], BIRD_WATTLE, 4);
  // eye: dark pupil with a thin amber iris ring and a white glint, OPEN
  // at the mid-shot frame. Batch 5 fix 2026-12-07: the batch 4 "closed-eye
  // snap moved to f330" did NOT fix the eye, because the closed eye at
  // f300 was never the snap: it was the RANDOM BLINK SCHEDULE. cast.ts
  // birdFace uses lidAt(t, 1), and at f300 blink = 1 (closed) for seed 1.
  // The blink seed is now 2 (cast.ts), verified: blink = 0 at f300, with
  // blinks still landing at f249-252, 315-318, 351-354 inside B03. The
  // eye is drawn unconditionally open whenever blink < 1; the blink
  // schedule, not the expr snap, is what closes it.
  const eye: P2 = [315, 255];
  const eyeY = expr === "down" ? eye[1] + 12 : eye[1];
  if (blink >= 1) p.stroke([[eye[0] - 26, eyeY], [eye[0] + 26, eyeY]], 8);
  else birdEyeAmber(p, [eye[0], eyeY], 26);
  if (expr === "down") p.stroke([[eye[0] - 26, eyeY - 12], [eye[0] + 26, eyeY - 12]], 8);
};

// ---------------- feather (S17 falling, S18 resting on the water) ----------------
// Drawn on a 300 x 300 canvas (Fx places use k = 1): a white-grey vane,
// tapered at both ends, with a pale central shaft and a few barb strokes.
export const drawFeather = (p: Pen) => {
  p.poly([[150, 28], [196, 92], [206, 172], [180, 252], [150, 274], [120, 252], [94, 172], [104, 92]], "#EDEAE2", 8);
  p.line([[150, 40], [150, 268]], "#B9B2A4", 5);
  for (const [x0, y0, x1, y1] of [[150, 90, 182, 108], [150, 130, 186, 146], [150, 170, 178, 184], [150, 90, 118, 108], [150, 130, 114, 146], [150, 170, 122, 184]] as [number, number, number, number][])
    p.stroke([[x0, y0], [x1, y1]], 3, "#C9C2B2");
};

// ---------------- binoculars (S09: over a front-view researcher) ----------------
// Two dark barrels over the eyes (adult front view: eyes at x 269 / 331,
// y ~300), pale lenses, bridge bar. Drawn after bodyFront in the same
// 600 x 1000 design space.
export const drawBinoculars = (p: Pen) => {
  p.stroke([[269, 288], [331, 288]], 6);
  p.ell(269, 300, 25, 27, "#20242A", 8);
  p.ell(331, 300, 25, 27, "#20242A", 8);
  p.dot(269, 300, 10, "#7FB2C9");
  p.dot(331, 300, 10, "#7FB2C9");
};
// ---------------- red list book (S02 prop, lower right) ----------------
// Drawn on a 280 x 400 canvas (Fx places use k = 1, so canvas pixels are
// design units): a red hardcover book, cream page block peeking out on the
// right, dark red spine on the left, gold rules, cream serif cover text
// "DAFTAR MERAH" / "2026" (Georgia, the same in-world serif paint.ts uses
// for the 1939 specimen tag). Staged in cast.ts at (0.48, 0.70, -0.2),
// w 0.26, h 0.37: through the S02 camera that projects to about 78-96
// percent of frame width and 71-85 percent of frame height, below the head
// and clear of the subtitle word.
export const drawRedListBook = (p: Pen) => {
  // page block, peeking out right and bottom of the cover
  p.poly([[22, 16], [262, 16], [262, 384], [22, 384]], "#F5F2EA", 8);
  p.stroke([[30, 60], [254, 60]], 2, "#D8D2C4");
  p.stroke([[30, 340], [254, 340]], 2, "#D8D2C4");
  // red hardcover
  p.poly([[14, 10], [254, 10], [254, 390], [14, 390]], "#A82A2A", 10);
  // spine: darker red band on the left, with gold rules
  p.poly([[14, 10], [46, 10], [46, 390], [14, 390]], "#7A1A1A", 0);
  p.stroke([[14, 52], [46, 52]], 3, "#E8C83A");
  p.stroke([[14, 348], [46, 348]], 3, "#E8C83A");
  // cover text, cream serif, centred on the cover (spine allowance: centre x 150)
  const g = p.g;
  g.save();
  g.fillStyle = "#F5F2EA";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold 40px Georgia, serif";
  g.fillText("DAFTAR", 150, 148);
  g.fillText("MERAH", 150, 196);
  g.strokeStyle = "#E8C83A";
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(100, 232); g.lineTo(200, 232); g.stroke();
  g.font = "bold 54px Georgia, serif";
  g.fillText("2026", 150, 292);
  g.restore();
};
