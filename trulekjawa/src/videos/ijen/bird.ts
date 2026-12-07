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

type P2 = [number, number];

export const BIRD_HEAD_BLACK = "#20242A";
export const BIRD_WATTLE = "#F5E6A8";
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

export type BirdPose = "stand" | "look" | "wade" | "peck" | "crouch";

/** Ricks fix item 7: the bird finally has an expression system, two states
 *  so a mid-shot snap reads. "alert": head up, eye open. "down": the head
 *  dips (head, beak, eye, wattle all shift down) and the eye half-lids, so
 *  the bird looks down at the water. cast.ts flips the state mid-shot. */
export type BirdExpr = "alert" | "down";

export const BIRD_RIM = "#E8D9B0";

const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const norm = (a: P2): P2 => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };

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

/** crest tuft: 3 small spiky triangles at the back-top of the crown
 *  (back = up-left when the bird faces right), like the reference tuft.
 *  Offsets are relative to the head centre, so every pose gets its tuft. */
const crest = (p: Pen, head: P2) => {
  const [hx, hy] = head;
  p.poly([[hx - 67, hy - 50], [hx - 85, hy - 78], [hx - 57, hy - 56]], BIRD_HEAD_BLACK, 6);
  p.poly([[hx - 51, hy - 58], [hx - 63, hy - 88], [hx - 43, hy - 62]], BIRD_HEAD_BLACK, 6);
  p.poly([[hx - 35, hy - 62], [hx - 41, hy - 90], [hx - 27, hy - 66]], BIRD_HEAD_BLACK, 6);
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

const drawLegs = (p: Pen, kind: "stand" | "wade" | "crouch") => {
  if (kind === "wade") {
    // far leg planted, near leg lifted: knee bent, foot dangling above the water
    const farToes: [P2, P2][] = [[[242, 962], [278, 974]], [[242, 962], [255, 978]], [[242, 962], [232, 978]], [[242, 962], [218, 970]]];
    p.line([[262, 545], [252, 720], [242, 962]], BIRD_LEG_FAR, 11);
    for (const t of farToes) p.line(t, BIRD_LEG_FAR, 7);
    claws(p, farToes);
    const nearToes: [P2, P2][] = [[[282, 830], [308, 852]], [[282, 830], [288, 858]], [[282, 830], [268, 852]]];
    p.line([[302, 545], [270, 640], [282, 830]], BIRD_LEG, 12);
    for (const t of nearToes) p.line(t, BIRD_LEG, 7);
    claws(p, nearToes);
    return;
  }
  if (kind === "crouch") {
    // legs folded under the lowered body: knees forward, feet still on the ground
    const farToes: [P2, P2][] = [[[244, 962], [278, 974]], [[244, 962], [256, 978]], [[244, 962], [234, 978]]];
    p.line([[262, 620], [238, 800], [244, 962]], BIRD_LEG_FAR, 11);
    for (const t of farToes) p.line(t, BIRD_LEG_FAR, 7);
    claws(p, farToes);
    const nearToes: [P2, P2][] = [[[326, 962], [362, 972]], [[326, 962], [338, 980]], [[326, 962], [314, 980]], [[326, 962], [302, 970]]];
    p.line([[304, 620], [338, 800], [326, 962]], BIRD_LEG, 12);
    for (const t of nearToes) p.line(t, BIRD_LEG, 7);
    claws(p, nearToes);
    return;
  }
  // stand: both legs straight down, three toes forward, one back toe
  const farToes: [P2, P2][] = [[[242, 962], [278, 974]], [[242, 962], [255, 978]], [[242, 962], [232, 978]], [[242, 962], [218, 970]]];
  p.line([[262, 545], [252, 720], [242, 962]], BIRD_LEG_FAR, 11);
  for (const t of farToes) p.line(t, BIRD_LEG_FAR, 7);
  claws(p, farToes);
  const nearToes: [P2, P2][] = [[[324, 962], [362, 972]], [[324, 962], [338, 980]], [[324, 962], [312, 980]], [[324, 962], [300, 970]]];
  p.line([[302, 545], [312, 720], [324, 962]], BIRD_LEG, 12);
  for (const t of nearToes) p.line(t, BIRD_LEG, 7);
  claws(p, nearToes);
};

type SideGeom = {
  head: P2; beakTip: P2; eye: P2; wattle: P2[]; neck: P2[];
  bodyDy: number; legs: "stand" | "wade" | "crouch";
};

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
  // head down to the water, feeding (kept for the wade beat if a still needs it)
  peck: {
    head: [358, 332], beakTip: [475, 397], eye: [384, 314],
    wattle: [[408, 344], [432, 358], [416, 380], [398, 364]],
    neck: [[348, 408], [332, 392], [356, 388]], bodyDy: 0, legs: "stand",
  },
  // body lowered, head tucked, half hidden by the reeds (S07)
  crouch: {
    head: [372, 298], beakTip: [505, 304], eye: [400, 280],
    wattle: [[448, 276], [472, 290], [456, 312], [438, 296]],
    neck: [[342, 478], [360, 380], [370, 352]], bodyDy: 75, legs: "crouch",
  },
};

/** side view facing right, like the reference. Head top y ~100 (crest),
 *  feet y ~980: the bird fills about 86 percent of the canvas height. */
export const drawBirdSide = (p: Pen, pose: BirdPose, expr: BirdExpr = "alert") => {
  const g = SIDE_GEOM[pose];
  const dy = expr === "down" ? 14 : 0;
  const head: P2 = [g.head[0], g.head[1] + dy];
  const eye: P2 = [g.eye[0], g.eye[1] + dy];
  const beakTip: P2 = [g.beakTip[0], g.beakTip[1] + dy * 0.6];
  const wattle: P2[] = g.wattle.map(([x, y]) => [x, y + dy] as P2);
  const body = shift(BODY_PTS, g.bodyDy);
  drawLegs(p, g.legs);
  // tail: WHITE, pointing left and slightly down, base tucked under the
  // body; a BROAD BLACK BAND across it with a white tip beyond, like the
  // reference (white tail, black band, white tip).
  p.poly([[102, 418 + g.bodyDy], [36, 440 + g.bodyDy], [26, 466 + g.bodyDy], [96, 466 + g.bodyDy]], BIRD_TAIL_WHITE, 8);
  p.poly([[74, 426 + g.bodyDy], [52, 434 + g.bodyDy], [46, 466 + g.bodyDy], [68, 466 + g.bodyDy]], BIRD_TAIL, 0);
  // body: one outlined blob, flat patches clipped inside
  p.poly(body, BIRD_WING, 12);
  p.clip(body, () => {
    p.ell(270, 522 + g.bodyDy, 118, 50, BIRD_BELLY, 0);
    p.ell(332, 468 + g.bodyDy, 56, 62, BIRD_BREAST, 0);
    p.ell(202, 452 + g.bodyDy, 128, 62, BIRD_WING_DARK, 0);
    p.ell(108, 468 + g.bodyDy, 32, 22, BIRD_BELLY, 0);
    p.poly([[132, 528 + g.bodyDy], [90, 498 + g.bodyDy], [84, 530 + g.bodyDy], [118, 556 + g.bodyDy]], BIRD_TAIL_WHITE, 0);
    // wing scallops: two rows of layered arcs, so the grey-brown wing
    // reads as overlapping feathers, like the reference.
    for (const [x0, y0] of [[270, 420], [240, 432], [208, 444], [260, 452], [230, 464], [198, 476]] as P2[])
      p.stroke([[x0, y0 + g.bodyDy], [x0 - 60, y0 + 16 + g.bodyDy]], 5, BIRD_FLIGHT);
  });
  p.poly(body, null, 12);
  // neck: thick black line with an ink rim, from the body front up to the head
  p.line(g.neck, BIRD_HEAD_BLACK, 52);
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

// ---------------- front view (S04: the bird turns to camera) ----------------
// Symmetric: black head centre top, small down-pointing beak, two small eyes,
// white belly front, grey-brown wing edges, two thin yellow legs splayed.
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
  // body: one outlined blob, black chest + white belly + dark wing edges
  // clipped inside (the reference breast is black, flowing down from the
  // neck, not grey-brown).
  const body: P2[] = [[210, 470], [240, 430], [300, 420], [360, 430], [390, 470], [385, 540], [350, 600], [250, 600], [215, 540]];
  p.poly(body, BIRD_WING, 12);
  p.clip(body, () => {
    p.ell(300, 478, 72, 56, BIRD_HEAD_BLACK, 0);
    p.ell(300, 552, 96, 56, BIRD_BELLY, 0);
    p.ell(226, 500, 34, 68, BIRD_WING_DARK, 0);
    p.ell(374, 500, 34, 68, BIRD_WING_DARK, 0);
  });
  p.poly(body, null, 12);
  // neck, head, beak pointing down at the viewer, two eyes, pale wattle.
  // Ricks fix item 8: the wide wattle band read as a cartoon grin at S04
  // distance (two yellow-ringed eyes + one wide yellow arc = a smiley).
  // The band is now TWO separate patches flanking the beak, with the black
  // beak triangle overlapping between them, and the eyes sit lower, so the
  // face reads as a bird, not a smiley. The patches are pale cream now.
  p.line([[300, 425], [300, 330]], BIRD_HEAD_BLACK, 46);
  p.ell(300, 220, 88, 86, BIRD_HEAD_BLACK, 12);
  // crest tuft at the top of the crown (small, centred, front view)
  p.poly([[288, 142], [282, 118], [296, 140]], BIRD_HEAD_BLACK, 6);
  p.poly([[312, 142], [318, 118], [304, 140]], BIRD_HEAD_BLACK, 6);
  p.arc(300, 220, 92, 90, -80, 50, 6, BIRD_RIM);
  p.poly([[258, 250], [290, 248], [288, 282], [262, 280]], BIRD_WATTLE, 0);
  p.poly([[310, 248], [342, 250], [338, 280], [312, 282]], BIRD_WATTLE, 0);
  p.poly([[300, 348], [272, 256], [328, 256]], BIRD_BEAK, 8);
  birdEye(p, [266, 222], 13);
  birdEye(p, [334, 222], 13);
};

// ---------------- face close-up (S02: dedicated canvas) ----------------
// The head alone fills the frame: head top y ~60 (6 percent), chin y ~540
// (54 percent), so the head is about 48 percent of the canvas height and,
// through the S02 camera (3.6 m, fov 38, frame height 2.51 m), about
// 46 percent of the frame height (fix1 2026-12-07: was 3.2 m / fov 36, head
// 54 percent, beak cut off at the left edge). Black head, pale wattle in
// front of the eye at the beak base, long black beak pointing RIGHT (like
// the reference), one dark eye with a white glint. Neck and shoulders fade
// out at the bottom of the canvas.
export const drawBirdFace = (p: Pen, blink = 0, expr: BirdExpr = "alert") => {
  // shoulders (grey-brown) then neck (black), both tucked under the head
  p.poly([[170, 650], [430, 650], [470, 780], [130, 780]], BIRD_WING, 0);
  p.poly([[210, 515], [390, 515], [430, 700], [170, 700]], BIRD_HEAD_BLACK, 0);
  // head
  p.ell(300, 300, 212, 240, BIRD_HEAD_BLACK, 14);
  // crest tuft at the back-top of the crown (back = left when facing right)
  p.poly([[140, 130], [120, 90], [150, 125]], BIRD_HEAD_BLACK, 8);
  p.poly([[165, 118], [150, 75], [175, 112]], BIRD_HEAD_BLACK, 8);
  p.poly([[190, 110], [182, 68], [200, 106]], BIRD_HEAD_BLACK, 8);
  // Ricks fix item 3: pale rim arc on the sun side, so the black head
  // separates from the dark background behind it. Thinned 10 -> 6: the
  // batch 1 S02 read flagged the rim as too thick/neon.
  p.arc(300, 300, 216, 244, -80, 50, 6, BIRD_RIM);
  // beak: long, pointing right, base half width 22 (slim, like the reference).
  // Tip (556, 320) protrudes ~44 past the head edge and lands at ~91% frame
  // width through the S02 camera, clear of the red list book (78-96% width
  // but 71-85% height; the beak sits at ~44% height).
  const head: P2 = [300, 300], tip: P2 = [556, 320];
  const d = norm(sub(tip, head));
  const bc: P2 = [head[0] + d[0] * 150, head[1] + d[1] * 150];
  const n: P2 = [-d[1], d[0]];
  p.poly([tip, [bc[0] + n[0] * 22, bc[1] + n[1] * 22], [bc[0] - n[0] * 22, bc[1] - n[1] * 22]], BIRD_BEAK, 10);
  // wattle: a compact pale almond in front of the eye at the beak base,
  // overlapping the beak base, plus a short pale lore stripe from beak to
  // eye. The old big yellow shield is gone: the reference wattle is pale
  // cream and much smaller than the eye-to-chin shield.
  p.poly([[398, 284], [446, 292], [470, 326], [448, 366], [402, 354], [384, 318]], BIRD_WATTLE, 0);
  p.poly([[438, 300], [398, 276], [390, 294], [428, 318]], BIRD_WATTLE, 0);
  // eye: open (dark pupil + white glint) or shut (a single lid dash) on a
  // blink frame. Ricks fix item 7: "down" drops the eye and half-lids it,
  // the mid-shot expression snap in S02 (head lowers onto the book).
  const eyeY = expr === "down" ? 264 : 252;
  if (blink >= 1) p.stroke([[352, eyeY], [404, eyeY]], 10);
  else birdEye(p, [378, eyeY], 30);
  if (expr === "down") p.stroke([[352, eyeY - 14], [404, eyeY - 14]], 10);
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
