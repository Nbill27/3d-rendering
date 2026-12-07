// CHAR_TRULEK: the Javan lapwing (Vanellus macropterus), drawn from code
// from the field-guide reference (trulek_jawa_reference.jpg, bird facing left).
// Reference mapping: BLACK head and neck, YELLOW facial skin / wattle wrapping
// from the beak base under the eye, black pointed beak, GREY-BROWN back and
// wings with dark flight feathers, WHITE belly and rump patch, black undertail,
// LONG THIN YELLOW legs with three forward toes. Ricks style: big head, thick
// black ink outline, flat painted fills, minimal face (one small eye, no nose),
// mostly still poses. Design space 600 x 1000, feet at y 975, like bodyFront
// in toon.ts, so the bird fills 85-90 percent of the canvas height and the
// cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries it at scale 1.
import { Pen } from "./toon";

type P2 = [number, number];

export const BIRD_HEAD_BLACK = "#20242A";
export const BIRD_WATTLE = "#F2D13D";
export const BIRD_BEAK = "#20242A";
export const BIRD_WING = "#8A7A66";
export const BIRD_WING_DARK = "#6E604E";
export const BIRD_FLIGHT = "#33302B";
export const BIRD_BELLY = "#F5F2EA";
export const BIRD_BREAST = "#A39A8C";
export const BIRD_LEG = "#EFC93A";
export const BIRD_LEG_FAR = "#C9A92C";
export const BIRD_TAIL = "#2E2A26";
export const BIRD_EYE = "#141414";

export type BirdPose = "stand" | "look" | "wade" | "peck" | "crouch";

/** Ricks fix item 7: the bird finally has an expression system, two states
 *  so a mid-shot snap reads. "alert": head up, eye open. "down": the head
 *  dips (head, beak, eye, wattle all shift down) and the eye half-lids, so
 *  the bird looks down at the water. cast.ts flips the state mid-shot. */
export type BirdExpr = "alert" | "down";

export const BIRD_RIM = "#E8D9B0";

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const norm = (a: P2): P2 => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };

/** pointed black beak: tip plus a base straddling the head edge, half width 17 */
const beak = (p: Pen, head: P2, tip: P2) => {
  const d = norm(sub(tip, head));
  const bc: P2 = [head[0] + d[0] * 58, head[1] + d[1] * 58];
  const n: P2 = [-d[1], d[0]];
  p.poly([tip, [bc[0] + n[0] * 17, bc[1] + n[1] * 17], [bc[0] - n[0] * 17, bc[1] - n[1] * 17]], BIRD_BEAK, 8);
};

/** one small eye: yellow ring (the lapwing eye ring) plus a dark pupil dot */
const birdEye = (p: Pen, e: P2, r = 15) => {
  p.ell(e[0], e[1], r, r, BIRD_WATTLE, 0);
  p.dot(e[0], e[1], Math.round(r * 0.55), BIRD_EYE);
};

// ---------------- side view ----------------
// Plump horizontal body, head up on a black neck, long thin yellow legs.
// The body is one outlined blob; belly, breast, wing panel, rump and
// undertail are flat patches clipped inside it, then the outline is
// re-stroked so the body reads as a single shape, not stacked ellipses.
const BODY_PTS: P2[] = [
  [248, 402], [282, 378], [350, 370], [430, 376], [492, 398], [522, 438],
  [508, 498], [472, 544], [402, 566], [322, 566], [272, 542], [246, 484], [242, 432],
];

const shift = (pts: P2[], dy: number): P2[] => pts.map(([x, y]) => [x, y + dy] as P2);

const drawLegs = (p: Pen, kind: "stand" | "wade" | "crouch") => {
  if (kind === "wade") {
    // far leg planted, near leg lifted: knee bent, foot dangling above the water
    p.line([[338, 545], [348, 720], [358, 962]], BIRD_LEG_FAR, 9);
    for (const t of [[[358, 962], [322, 974]], [[358, 962], [345, 978]], [[358, 962], [368, 978]], [[358, 962], [382, 970]]] as [P2, P2][])
      p.line(t, BIRD_LEG_FAR, 6);
    p.line([[298, 545], [330, 640], [318, 830]], BIRD_LEG, 10);
    for (const t of [[[318, 830], [292, 852]], [[318, 830], [312, 858]], [[318, 830], [332, 852]]] as [P2, P2][])
      p.line(t, BIRD_LEG, 6);
    return;
  }
  if (kind === "crouch") {
    // legs folded under the lowered body: knees forward, feet still on the ground
    p.line([[338, 620], [362, 800], [356, 962]], BIRD_LEG_FAR, 9);
    for (const t of [[[356, 962], [322, 974]], [[356, 962], [344, 978]], [[356, 962], [366, 978]]] as [P2, P2][])
      p.line(t, BIRD_LEG_FAR, 6);
    p.line([[296, 620], [262, 800], [274, 962]], BIRD_LEG, 10);
    for (const t of [[[274, 962], [238, 972]], [[274, 962], [262, 980]], [[274, 962], [286, 980]], [[274, 962], [298, 970]]] as [P2, P2][])
      p.line(t, BIRD_LEG, 6);
    return;
  }
  // stand: both legs straight down, three toes forward, one back toe
  p.line([[338, 545], [348, 720], [358, 962]], BIRD_LEG_FAR, 9);
  for (const t of [[[358, 962], [322, 974]], [[358, 962], [345, 978]], [[358, 962], [368, 978]], [[358, 962], [382, 970]]] as [P2, P2][])
    p.line(t, BIRD_LEG_FAR, 6);
  p.line([[298, 545], [288, 720], [276, 962]], BIRD_LEG, 10);
  for (const t of [[[276, 962], [238, 972]], [[276, 962], [262, 980]], [[276, 962], [288, 980]], [[276, 962], [300, 970]]] as [P2, P2][])
    p.line(t, BIRD_LEG, 6);
};

type SideGeom = {
  head: P2; beakTip: P2; eye: P2; wattle: P2[]; neck: P2[];
  bodyDy: number; legs: "stand" | "wade" | "crouch";
};

const SIDE_GEOM: Record<BirdPose, SideGeom> = {
  // head up, beak level, the hook pose (S01, S06)
  stand: {
    head: [215, 190], beakTip: [130, 200], eye: [186, 172],
    wattle: [[168, 196], [205, 192], [218, 224], [205, 262], [172, 256], [158, 224]],
    neck: [[252, 408], [228, 320], [214, 248]], bodyDy: 0, legs: "stand",
  },
  // head turned back over the shoulder, scanning the empty marsh (S03)
  look: {
    head: [262, 176], beakTip: [176, 156], eye: [236, 158],
    wattle: [[212, 176], [248, 170], [260, 200], [248, 238], [214, 232], [204, 200]],
    neck: [[252, 408], [292, 310], [258, 232]], bodyDy: 0, legs: "stand",
  },
  // one leg lifted, stepping through shallow water (S05)
  wade: {
    head: [215, 190], beakTip: [130, 200], eye: [186, 172],
    wattle: [[168, 196], [205, 192], [218, 224], [205, 262], [172, 256], [158, 224]],
    neck: [[252, 408], [228, 320], [214, 248]], bodyDy: 0, legs: "wade",
  },
  // head down to the water, feeding (kept for the wade beat if a still needs it)
  peck: {
    head: [242, 332], beakTip: [152, 384], eye: [216, 314],
    wattle: [[192, 330], [226, 326], [238, 356], [224, 390], [192, 384], [182, 356]],
    neck: [[252, 408], [268, 392], [244, 388]], bodyDy: 0, legs: "stand",
  },
  // body lowered, head tucked, half hidden by the reeds (S07)
  crouch: {
    head: [228, 298], beakTip: [142, 302], eye: [200, 280],
    wattle: [[176, 296], [212, 292], [224, 322], [210, 356], [178, 350], [168, 320]],
    neck: [[258, 478], [240, 380], [230, 352]], bodyDy: 75, legs: "crouch",
  },
};

/** side view facing left, like the reference. Head top y ~116, feet y ~980:
 *  the bird fills about 86 percent of the canvas height. */
export const drawBirdSide = (p: Pen, pose: BirdPose, expr: BirdExpr = "alert") => {
  const g = SIDE_GEOM[pose];
  const dy = expr === "down" ? 14 : 0;
  const head: P2 = [g.head[0], g.head[1] + dy];
  const eye: P2 = [g.eye[0], g.eye[1] + dy];
  const beakTip: P2 = [g.beakTip[0], g.beakTip[1] + dy * 0.6];
  const wattle: P2[] = g.wattle.map(([x, y]) => [x, y + dy] as P2);
  const body = shift(BODY_PTS, g.bodyDy);
  drawLegs(p, g.legs);
  // tail: dark, pointing right and slightly down, base tucked under the body
  p.poly([[498, 418 + g.bodyDy], [566, 442 + g.bodyDy], [576, 468 + g.bodyDy], [506, 466 + g.bodyDy]], BIRD_TAIL, 8);
  // body: one outlined blob, flat patches clipped inside
  p.poly(body, BIRD_WING, 12);
  p.clip(body, () => {
    p.ell(330, 522 + g.bodyDy, 118, 50, BIRD_BELLY, 0);
    p.ell(268, 468 + g.bodyDy, 56, 62, BIRD_BREAST, 0);
    p.ell(398, 452 + g.bodyDy, 128, 62, BIRD_WING_DARK, 0);
    p.ell(492, 468 + g.bodyDy, 32, 22, BIRD_BELLY, 0);
    p.poly([[468, 528 + g.bodyDy], [510, 498 + g.bodyDy], [516, 530 + g.bodyDy], [482, 556 + g.bodyDy]], BIRD_TAIL, 0);
    for (const [x0, y0] of [[330, 420], [360, 432], [392, 444]] as P2[])
      p.stroke([[x0, y0 + g.bodyDy], [x0 + 52, y0 + 14 + g.bodyDy]], 4, BIRD_FLIGHT);
  });
  p.poly(body, null, 12);
  // neck: thick black line with an ink rim, from the body front up to the head
  p.line(g.neck, BIRD_HEAD_BLACK, 52);
  // head: big black round head, beak, yellow wattle, one small eye
  p.ell(head[0], head[1], 80, 74, BIRD_HEAD_BLACK, 12);
  // Ricks fix item 3: a pale rim arc on the sun side of the head (sun az
  // 75-100 is screen right), so the black head separates from the dark
  // treeline behind it instead of fading into it.
  p.arc(head[0], head[1], 84, 78, -75, 55, 7, BIRD_RIM);
  beak(p, head, beakTip);
  p.poly(wattle, BIRD_WATTLE, 0);
  birdEye(p, eye);
  if (expr === "down") p.stroke([[eye[0] - 15, eye[1] - 8], [eye[0] + 15, eye[1] - 8]], 9);
};

// ---------------- front view (S04: the bird turns to camera) ----------------
// Symmetric: black head centre top, small down-pointing beak, two small eyes,
// white belly front, grey-brown wing edges, two thin yellow legs splayed.
export const drawBirdFront = (p: Pen) => {
  // legs first so the body covers their tops
  p.line([[272, 650], [262, 800], [252, 962]], BIRD_LEG, 10);
  for (const t of [[[252, 962], [222, 972]], [[252, 962], [246, 980]], [[252, 962], [272, 978]]] as [P2, P2][])
    p.line(t, BIRD_LEG, 6);
  p.line([[328, 650], [338, 800], [348, 962]], BIRD_LEG, 10);
  for (const t of [[[348, 962], [378, 972]], [[348, 962], [354, 980]], [[348, 962], [328, 978]]] as [P2, P2][])
    p.line(t, BIRD_LEG, 6);
  // body: one outlined blob, white belly + dark wing edges clipped inside
  const body: P2[] = [[210, 470], [240, 430], [300, 420], [360, 430], [390, 470], [385, 540], [350, 600], [250, 600], [215, 540]];
  p.poly(body, BIRD_WING, 12);
  p.clip(body, () => {
    p.ell(300, 552, 96, 56, BIRD_BELLY, 0);
    p.ell(226, 500, 34, 68, BIRD_WING_DARK, 0);
    p.ell(374, 500, 34, 68, BIRD_WING_DARK, 0);
  });
  p.poly(body, null, 12);
  // neck, head, beak pointing down at the viewer, two eyes, yellow wattle.
  // Ricks fix item 8: the wide wattle band read as a cartoon grin at S04
  // distance (two yellow-ringed eyes + one wide yellow arc = a smiley).
  // The band is now TWO separate patches flanking the beak, with the black
  // beak triangle overlapping between them, and the eyes sit lower, so the
  // face reads as a bird, not a smiley.
  p.line([[300, 425], [300, 330]], BIRD_HEAD_BLACK, 46);
  p.ell(300, 220, 88, 86, BIRD_HEAD_BLACK, 12);
  p.arc(300, 220, 92, 90, -80, 50, 6, BIRD_RIM);
  p.poly([[258, 250], [290, 248], [288, 282], [262, 280]], BIRD_WATTLE, 0);
  p.poly([[310, 248], [342, 250], [338, 280], [312, 282]], BIRD_WATTLE, 0);
  p.poly([[300, 332], [266, 256], [334, 256]], BIRD_BEAK, 8);
  birdEye(p, [266, 222], 13);
  birdEye(p, [334, 222], 13);
};

// ---------------- face close-up (S02: dedicated canvas) ----------------
// The head alone fills the frame: head top y ~60 (6 percent), chin y ~540
// (54 percent), so the head is about 48 percent of the canvas height and,
// through the S02 camera (3.6 m, fov 38, frame height 2.51 m), about
// 46 percent of the frame height (fix1 2026-12-07: was 3.2 m / fov 36, head
// 54 percent, beak cut off at the left edge). Black head, big yellow wattle
// wrapping under the eye, long black beak pointing left, one small eye with a
// yellow ring. Neck and shoulders fade out at the bottom of the canvas.
export const drawBirdFace = (p: Pen, blink = 0, expr: BirdExpr = "alert") => {
  // shoulders (grey-brown) then neck (black), both tucked under the head
  p.poly([[170, 650], [430, 650], [470, 780], [130, 780]], BIRD_WING, 0);
  p.poly([[210, 515], [390, 515], [430, 700], [170, 700]], BIRD_HEAD_BLACK, 0);
  // head
  p.ell(300, 300, 212, 240, BIRD_HEAD_BLACK, 14);
  // Ricks fix item 3: pale rim arc on the sun side, so the black head
  // separates from the dark background behind it.
  p.arc(300, 300, 216, 244, -80, 50, 10, BIRD_RIM);
  // beak: long, pointing left, base half width 26
  const head: P2 = [300, 300], tip: P2 = [52, 318];
  const d = norm(sub(tip, head));
  const bc: P2 = [head[0] + d[0] * 150, head[1] + d[1] * 150];
  const n: P2 = [-d[1], d[0]];
  p.poly([tip, [bc[0] + n[0] * 26, bc[1] + n[1] * 26], [bc[0] - n[0] * 26, bc[1] - n[1] * 26]], BIRD_BEAK, 10);
  // wattle: big yellow patch from the beak base wrapping under the eye,
  // plus the yellow lore stripe from beak to eye. Fix1 2026-12-07: slightly
  // narrower and tapered at the bottom so it reads as a facial patch, not a
  // shield; the eye ring grew 26 -> 30 so the eye reads at the new distance.
  p.poly([[172, 300], [232, 284], [260, 316], [252, 386], [202, 415], [166, 382], [156, 336]], BIRD_WATTLE, 0);
  p.poly([[150, 296], [205, 268], [212, 286], [158, 312]], BIRD_WATTLE, 0);
  // eye: open (ring + pupil) or shut (a single lid dash) on a blink frame.
  // Ricks fix item 7: "down" drops the eye and half-lids it, the mid-shot
  // expression snap in S02 (head lowers onto the book).
  const eyeY = expr === "down" ? 264 : 252;
  if (blink >= 1) p.stroke([[196, eyeY], [248, eyeY]], 10);
  else birdEye(p, [222, eyeY], 30);
  if (expr === "down") p.stroke([[196, eyeY - 14], [248, eyeY - 14]], 10);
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
