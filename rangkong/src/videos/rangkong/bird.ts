// CHAR_RANGKONG_JANTAN: Helmeted Hornbill (Rhinoplax vigil), MALE, drawn in
// code on canvas, Ricks Clips style (flat colour, thick black outline,
// minimal face). No AI image, no pasted photo, no GLB.
//
// DESIGN (wowo's references, parent-verified 2026-12-07):
// - Close-up photo (reference_beak_closeup_wowo.jpg, wowo 2026-12-07
//   11:13): casque gradient PALE YELLOW front/top, ORANGE middle, RED at
//   the back near the eye; upper bill pale yellow long and pointed, lower
//   bill ORANGE, slightly open; eye dark with a reddish ring; crest BIG
//   spiky black-orange; throat pouch HUGE, deep mauve-purple-red, heavily
//   wrinkled with diagonal folds, hanging below the WHOLE bill.
// - Hornbill Specialist Group infographic (reference_infographic_wowo.jpg,
//   wowo 2026-12-07 11:13): casque big and long like a helmet (yellow
//   front, red back); strong two-tone beak; cool spiky hairstyle; big red
//   wrinkled pouch that stores food; tail VERY long, white with a black
//   band; body black; WHITE BELLY PATCH; legs pink-red.
// - Upper body and wings glossy black; flight feathers black with WHITE
//   tips; central tail VERY long, white with a black band near the tip.
// The green in wowo's first flight photo is leaf reflection, NOT the
// pouch colour (pouch is mauve-red, never green).
//
// BIRDFIX 2026-12-07 (wowo: "masih banyak kecacatan di karakter burungnya"
// + "di bagian-bagian paruh masih kurang rapih ga sesuai sama aslinya").
// BEAK REBUILT FIRST: the casque is now a TALL block (height ~67% of its
// length, flat top sloping gently to a steep front face); the bill is
// drawn FIRST and the casque over its top-rear, so the helmet sits on the
// bill with ONE clean seam; the eye sits on a bare-skin patch so the dark
// eye reads instead of vanishing on the black head.
//
// BIRDV3 2026-12-07 11:20 (wowo's character sheet, "nih contoh yg bener",
 // reference_character_sheet_wowo.png, now the canonical design target):
 // casque red-orange swept back like a flame, pale yellow front tip only
 // (script sentence 3: "balung padat berwarna merah dan oranye"); bill
 // pale cream-yellow with a brownish-red base near the face; neck/cheek
 // GOLDEN-YELLOW with dark throat stripes and NO pouch (the sheet shows no
 // pouch; the narration never mentions it; the photo/infographic pouch is
 // real anatomy but the sheet is wowo's chosen look, so the V2 pouch is
 // removed); eye BIG and expressive; crest spiky black; legs/feet GREY;
 // wings layered, flight tips broadly cream. Belly: modest cream
 // underside (compromise: infographic + real bird say white underparts,
 // sheet says black). See AUDIT_BIRD_V3.md for the conflict table.
// BODY: the perched torso is a tapered shape (full chest, narrow rear)
// with a READABLE folded wing (own outline, feather lines, small white
// tips on the wing itself) and a small cream belly crescent at the very
// bottom (no more white egg, no white rectangle artifact, no stray white
// arc). The flight wing is a broad silhouette fan sweeping BACK from the
// shoulder (up-back on the upstroke, down-back on the downstroke), drawn
// as one filled shape with a single outline, not five separate sticks;
// the flight tail is long and horizontal; the stray yellow leg line in
// flight is deleted. S11 gets a lateral bow in world.ts so the bird clears
// the fig trunk at the mid still.
//
// The bird is a camera-facing card (THREE.Sprite) per pose, pre-rendered
// once to CanvasTexture. Poses are quantised (no per-frame redraw): perch
// variants (turn / blink / fig / bow / alert), 4 wing-flap phases, head
// close-up (blink), carved casque. world.ts picks the pose per shot and
// swaps the sprite map; the flap phase advances with the frame.
import * as THREE from "three";

export type BirdPose =
  | "perch" | "perchBlink" | "perchFig" | "perchBow" | "perchAlert"
  | "perchTail" | "perchLegs"
  | "perchToes" | "perchToes9" | "perchAlertToes" | "perchFigToes" | "perchBowToes"
  | "head" | "headBlink"
  | "fly0" | "fly1" | "fly2" | "fly3"
  | "carve";

/** canvas size + world size (metres) per pose family. */
const SIZES: Record<string, { cw: number; ch: number; w: number; h: number }> = {
  perch: { cw: 1000, ch: 1200, w: 1.92, h: 2.3 },
  head: { cw: 900, ch: 900, w: 1.5, h: 1.5 },
  fly: { cw: 1500, ch: 900, w: 3.4, h: 2.04 },
  carve: { cw: 900, ch: 760, w: 2.2, h: 1.86 },
};
const family = (p: BirdPose) =>
  p.startsWith("perch") ? "perch" : p.startsWith("head") ? "head" : p.startsWith("fly") ? "fly" : "carve";

export const birdSize = (p: BirdPose): [number, number] => {
  const s = SIZES[family(p)];
  return [s.w, s.h];
};

// ---------------- palette ----------------
// BIRDV3 palette: casque red-orange flame with a pale yellow tip;
// bill pale cream-yellow with a brownish-red base; cheek/neck golden;
// legs/feet grey (character sheet). The V2 pouch colours are deleted
// with the pouch itself.
const INK = "#0B0B0B";
const CASQUE = "#B81E2E"; const CASQUE_DARK = "#8E1420"; const CASQUE_LIT = "#D83242";
const CASQUE_YEL = "#F6D95C"; const CASQUE_ORG = "#EE8A24"; const CASQUE_REDORG = "#D93A1E"; const CASQUE_WORN = "#F9E08A";
const BILL_UP = "#F9E69A"; const BILL_UP_TIP = "#F5D020";
const BILL_LO = "#E8963A"; const BILL_LO_TIP = "#E07A1A";
const BILL_BASE = "#A03A22";
const MOUTH = "#4A1408";
const EYE_RING = "#A83A28";
const SKIN = "#C65A34";
const GOLD = "#E8A81C";
const BLACK = "#161210";
const WING_BLACK = "#2A2118";
const FAR_WING = "#241A12";
const CREAM = "#F2E8D0";
const TAIL_W = "#F5F2E8";
const CROWN = "#B45A1E";
const LEG = "#8A8D90";

type G = CanvasRenderingContext2D;
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); g.stroke();
};
// Fill-only ellipse (no ink outline): for colour zones inside a shape
// (belly, chest), so they read as part of the body, not separate white eggs.
const ellF = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill();
};
const poly = (g: G, pts: [number, number][]) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fill(); g.stroke();
};
const curve = (g: G, pts: [number, number][], close = true) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 2) {
    if (i + 1 < pts.length) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    else g.lineTo(pts[i][0], pts[i][1]);
  }
  if (close) g.closePath();
  g.fill(); g.stroke();
};

// ---------------- head (shared by perch / fly / head poses) ----------------
// Drawn facing right, head centre (hx, hy), scale s (1 = perched head).
// turn: -1 = looking left (alert scan), 0 = forward, 1 = toward camera.
// bow: radians to pitch the whole head down (S8).
// BIRDFIX: the beak is drawn in anatomical order now: bill first, then the
// casque sitting on top of it (one clean seam), then the skin patch, golden
// cheek and eye. The old order (casque first, bill over it) cut the casque's
// bottom edge with the bill's top edge and left the pale tip floating.
const drawHead = (g: G, hx: number, hy: number, s: number, o: { blink?: boolean; alert?: boolean; bow?: number; fig?: boolean; turn?: number } = {}) => {
  g.save();
  g.translate(hx, hy);
  if (o.bow) g.rotate(o.bow);
  g.scale(s, s);
  g.translate(-hx, -hy);
  g.lineJoin = "round"; g.lineCap = "round";
  // Crest: BIG spiky black bristles fanning back from behind the casque
  // (wowo's close-up photo + infographic "gaya rambut keren"). Round 1
  // shortened them; the photo shows a prominent spiky crest, so they are
  // long again, with orange-brown tips on the outer spikes.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 9;
  poly(g, [[hx - 95, hy - 42], [hx - 168, hy - 148], [hx - 118, hy - 96], [hx - 155, hy - 180], [hx - 102, hy - 102], [hx - 120, hy - 178], [hx - 72, hy - 96], [hx - 78, hy - 150], [hx - 45, hy - 85]]);
  g.strokeStyle = CROWN; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-168, -148, -150, -128], [-155, -180, -140, -158], [-120, -178, -106, -156]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Crown: a tuft of brown-orange feathers behind the casque rear.
  g.fillStyle = CROWN; g.strokeStyle = INK; g.lineWidth = 5;
  ell(g, hx - 62, hy - 118, 30, 16, -0.6);
  g.strokeStyle = CROWN; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-58, -108, -92, -132], [-52, -116, -82, -142], [-66, -104, -98, -118], [-46, -112, -72, -138]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Head: black rounded shape.
  g.fillStyle = BLACK; g.lineWidth = 10;
  ell(g, hx, hy, 92, 85, 0.08);
  // Bill in TWO mandibles (wowo's close-up photo + infographic): the upper
  // bill is pale yellow, long, slender and pointed; the lower bill is
  // orange and clearly separate, slightly open. A dark mouth shape is
  // drawn first (fill only, no stroke) so the gap between the mandibles
  // reads as a dark open mouth, never as a hole through to the background.
  // The casque is drawn over the top-rear of the upper bill next.
  // curve() always strokes, so the stroke is set to the mouth colour
  // too: an ink stroke here would double the bill outline.
  g.fillStyle = MOUTH; g.strokeStyle = MOUTH; g.lineWidth = 10;
  curve(g, [[hx - 15, hy - 44], [hx + 120, hy - 32], [hx + 232, hy + 2], [hx + 250, hy + 14], [hx + 232, hy + 30], [hx + 120, hy + 38], [hx - 8, hy + 28]]);
  // Upper mandible: pale yellow, deeper at the base, gently downcurved to
  // a pointed tip.
  const bilU = g.createLinearGradient(hx, hy - 40, hx + 250, hy + 10);
  bilU.addColorStop(0, BILL_UP); bilU.addColorStop(1, BILL_UP_TIP);
  g.fillStyle = bilU; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 15, hy - 44], [hx + 120, hy - 36], [hx + 230, hy - 4], [hx + 252, hy + 6], [hx + 246, hy + 16], [hx + 130, hy + 18], [hx - 10, hy + 12]]);
  // Lower mandible: softer orange, slightly shorter, sitting just below
  // the upper one with only a thin gap (the character sheet's neutral
  // bill is near-closed; the dark mouth shows as a thin line between
  // them, wider only toward the tip).
  const bilL = g.createLinearGradient(hx, hy + 18, hx + 235, hy + 38);
  bilL.addColorStop(0, BILL_LO); bilL.addColorStop(1, BILL_LO_TIP);
  g.fillStyle = bilL; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 8, hy + 18], [hx + 110, hy + 24], [hx + 220, hy + 28], [hx + 234, hy + 28], [hx + 228, hy + 36], [hx + 120, hy + 38], [hx - 2, hy + 32]]);
  // Brownish-red base near the face (character sheet): a small zone at
  // the bill base, over both mandibles, under the casque. Fill only in
  // its own colour (poly strokes, so the stroke is set to the same
  // colour); the casque covers its top and the skin patch its rear.
  g.fillStyle = BILL_BASE; g.strokeStyle = BILL_BASE; g.lineWidth = 10;
  poly(g, [[hx - 12, hy - 8], [hx + 48, hy + 0], [hx + 44, hy + 22], [hx - 8, hy + 18]]);
  // Casque: the big helmet, swept back like a FLAME (character sheet):
  // the rear top rises to a peak and the top edge sweeps down to the
  // front face. GRADIENT along its length: pale yellow only at the front
  // tip (~25%), orange in the middle, red-orange to red at the back near
  // the eye (script sentence 3: "balung padat berwarna merah dan oranye").
  // Its bottom edge is the one clean seam where the helmet meets the bill.
  const cas = g.createLinearGradient(hx + 120, hy - 110, hx - 70, hy - 110);
  cas.addColorStop(0, CASQUE_YEL); cas.addColorStop(0.25, CASQUE_ORG); cas.addColorStop(0.55, CASQUE_REDORG); cas.addColorStop(1, CASQUE);
  g.fillStyle = cas; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 72, hy - 32], [hx - 72, hy - 158], [hx - 38, hy - 172], [hx + 60, hy - 158], [hx + 112, hy - 122], [hx + 124, hy - 70], [hx + 96, hy - 48]]);
  // Worn front: a soft-edged paler zone on the front fifth of the block.
  // NO ink stroke on its inner edge: a straight vertical line there read
  // as a crack splitting the casque in the S02 close-up. The boundary is
  // a smooth curve, fill only.
  g.fillStyle = CASQUE_WORN;
  g.beginPath();
  g.moveTo(hx + 100, hy - 144);
  g.quadraticCurveTo(hx + 116, hy - 132, hx + 121, hy - 112);
  g.quadraticCurveTo(hx + 124, hy - 88, hx + 122, hy - 60);
  g.quadraticCurveTo(hx + 110, hy - 52, hx + 98, hy - 50);
  g.quadraticCurveTo(hx + 92, hy - 96, hx + 100, hy - 144);
  g.fill();
  // Casque texture: two short diagonal streaks, never vertical, low alpha.
  g.strokeStyle = "rgba(90,10,20,0.45)"; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-45, -138, 5, -118], [0, -152, 52, -130]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Bare facial skin around the eye (the real bird has bare reddish skin
  // there), so the dark eye reads instead of vanishing on the black head.
  // Slightly larger than round 1 and reddish-orange like the photo, still
  // below the casque seam so it never covers the seam line.
  g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 4;
  curve(g, [[hx - 22, hy - 30], [hx + 16, hy - 38], [hx + 36, hy - 26], [hx + 30, hy + 2], [hx - 2, hy + 8], [hx - 24, hy - 6], [hx - 22, hy - 30]]);
  // Cheek + throat: GOLDEN-YELLOW (character sheet, "nih contoh yg bener").
  // BIRDV3 removes the V2 pouch entirely: the sheet shows no pouch, only
  // a golden neck with a few dark throat stripes, and the narration never
  // mentions the pouch. The cheek is a fill-only patch under the bill
  // (front of the chin and throat only, NOT the whole lower head: the
  // first V3 cheek wrapped the whole lower half and read as a yellow
  // balloon). Its outer edge stays inside the head ellipse, so a thin
  // black crescent reads as the head's outline. The dark stripes sit on
  // it like the sheet's throat stripes.
  g.fillStyle = GOLD; g.strokeStyle = GOLD; g.lineWidth = 6;
  curve(g, [[hx + 84, hy + 8], [hx + 62, hy + 48], [hx + 30, hy + 68], [hx - 5, hy + 78], [hx - 35, hy + 55], [hx - 45, hy + 30], [hx - 20, hy + 28], [hx + 30, hy + 30], [hx + 84, hy + 8]]);
  g.strokeStyle = "rgba(70,35,10,0.75)"; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-15, 55, 18, 60], [-8, 64, 22, 68]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Eye: BIG and expressive (character sheet), dark with a big white
  // highlight; the reddish ring from the close-up photo is kept thin.
  // Alert = wider; blink = a line.
  const ex = hx + 6 + (o.turn ?? 0) * 6, ey = hy - 18;
  if (o.blink) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(ex - 14, ey); g.lineTo(ex + 14, ey); g.stroke();
  } else {
    g.strokeStyle = EYE_RING; g.lineWidth = 4;
    g.beginPath(); g.arc(ex, ey, 21, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#1A1210"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(ex, ey, o.alert ? 20 : 18, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.arc(ex + 6, ey - 6, 6, 0, Math.PI * 2); g.fill();
  }
  // Fig in the bill (S6): a red fig on a leafy twig, held just ahead of
  // the bill tip with a visible gap (sheet "Makan Buah"), never a ball
  // glued to the nose. Oval fig, stem up to a small twig + leaves.
  if (o.fig) {
    g.strokeStyle = "#3a5a2c"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(hx + 282, hy - 12); g.lineTo(hx + 292, hy - 28); g.stroke();
    g.beginPath(); g.moveTo(hx + 292, hy - 28); g.lineTo(hx + 306, hy - 34); g.stroke();
    g.fillStyle = "#4a7a3a"; g.strokeStyle = INK; g.lineWidth = 4;
    ell(g, hx + 300, hy - 34, 14, 6, -0.5);
    ell(g, hx + 312, hy - 24, 12, 5, 0.4);
    g.fillStyle = "#C83A2A"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.ellipse(hx + 282, hy + 12, 20, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.beginPath(); g.arc(hx + 275, hy + 3, 5, 0, Math.PI * 2); g.fill();
  }
  g.restore();
};

// ---------------- perched tail (separate sprite, BEHIND the branch) ----------------
// The tail is drawn on its own transparent 1000x1200 canvas with the SAME
// coordinate mapping as drawPerched, so a tail sprite placed on the
// camera-to-body ray behind the body (world.ts) maps to the screen exactly
// like the body canvas. The 3D perch branch (closer than the tail sprite)
// then occludes the tail where they cross, and the body sprite (in front
// of the branch) occludes the tail base, so the tail reads as hanging
// BEHIND the branch like the sheet's Bertengger pose. The flying tail is
// untouched (horizontal, never crosses a branch).
const drawPerchTail = (g: G) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = FAR_WING; g.strokeStyle = INK; g.lineWidth = 9;
  curve(g, [[478, 752], [362, 862], [258, 992], [228, 1068], [238, 1128], [272, 1138], [328, 1048], [398, 948], [508, 812]]);
  g.fillStyle = TAIL_W; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[450, 765], [335, 875], [230, 1005], [200, 1080], [210, 1140], [245, 1150], [300, 1060], [370, 960], [480, 825]]);
  g.fillStyle = BLACK; g.lineWidth = 7; g.strokeStyle = INK;
  poly(g, [[323, 1020], [303, 1046], [259, 1011], [281, 983]]);
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(430, 820); g.lineTo(250, 1080); g.stroke();
};

// ---------------- perched feet, split across the branch ----------------
// FEETFIX 2026-12-07 (wowo: "kakinya keliatan kayaa nembus sih"): the old
// single-canvas feet drew the legs + toes in the body sprite, IN FRONT of
// the 3D branch, so the grey legs crossed the whole branch face and the
// toes dangled below its bottom edge. Measured by projection (see
// QA_FEET_FIX_LOCAL.md): the branch bottom edge sits at canvas y 940-1010
// at the feet depending on the shot, not y 1017 as the perch round
// assumed, so the old toe tips at y 1010 overhung the bottom edge by
// 11-70 canvas px. The feet are now split across the branch, the same way
// the perch round split the tail:
// - drawPerchLegs: legs only, on a sprite BEHIND the branch (world.ts
//   setPerchLegs, same placement as the tail sprite). The legs run from
//   inside the body (y 860) to y 920, which is below the highest branch
//   top (y 901, S08 left foot) and above the lowest branch bottom (y 940,
//   S04 left foot) in every perched shot, so the branch occludes the legs
//   below its top edge and they never show below its bottom edge. The only
//   visible leg is the short stub in the gap between the body bottom and
//   the branch top, where such a gap exists.
// - drawPerchToes: toes only, on a sprite IN FRONT of the branch (world.ts
//   setPerchToes, same position as the body sprite). Three toes per foot
//   wrap down the FRONT face of the branch and end just above the branch
//   bottom edge with a visible hook curling back up, like the sheet's
//   Bertengger pose. The branch bottom edge sits at a different canvas y
//   in each shot, so each toes pose carries its own per-foot end y (the
//   toe's lowest point lands ~9 px above the bottom edge).
// The body canvas (drawPerched) draws NO legs or feet any more. The
// contact shadow moves into the toes canvas, on the branch face under the
// toes. Character design unchanged: grey legs/feet, same as the sheet.
const drawPerchLegs = (g: G) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  g.strokeStyle = LEG; g.lineWidth = 24;
  g.beginPath(); g.moveTo(500, 860); g.lineTo(495, 920); g.stroke();
  g.beginPath(); g.moveTo(565, 860); g.lineTo(570, 920); g.stroke();
};

// Toe end y per toes pose: {left foot x 495, right foot x 570}. Values are
// the path's yEnd; the toe's lowest point lands ~4 px above that, i.e.
// ~9 px above the branch bottom edge measured for that shot.
const TOE_ENDS: Record<string, { left: number; right: number }> = {
  perchToes: { left: 974, right: 991 }, // S01: branch bottom 979 / 996
  perchToes9: { left: 982, right: 1005 }, // S09: branch bottom 987 / 1010
  perchAlertToes: { left: 935, right: 967 }, // S04: branch bottom 940 / 972
  perchFigToes: { left: 982, right: 994 }, // S06: branch bottom 987 / 999
  perchBowToes: { left: 985, right: 953 }, // S08: branch bottom 990 / 958
};
const drawPerchToes = (g: G, ends: { left: number; right: number }) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  // Contact shadow on the branch face, under the toes (the branch face
  // spans canvas y ~833-1010 at the feet in every perched shot, so y 915
  // sits on the face in all of them). Drawn first so the toes sit on it.
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.beginPath(); g.ellipse(532, 915, 90, 10, 0, 0, Math.PI * 2); g.fill();
  // One toe: a stroked path down the branch face, ending in a hook that
  // curls back up and inward (toward the foot centre). INK under-stroke +
  // LEG over-stroke, so the toe carries the character's thick black
  // outline against the brown branch.
  const toe = (xTop: number, xBot: number, yEnd: number, hookX: number) => {
    const path = () => {
      g.beginPath();
      g.moveTo(xTop, 882);
      g.quadraticCurveTo(xTop + (xBot - xTop) * 0.5, 882 + (yEnd - 882) * 0.55, xBot, yEnd - 10);
      g.quadraticCurveTo(xBot + hookX * 0.5, yEnd + 2, xBot + hookX, yEnd - 12);
      g.stroke();
    };
    g.strokeStyle = INK; g.lineWidth = 13; path();
    g.strokeStyle = LEG; g.lineWidth = 9; path();
  };
  // Three toes per foot, fanning outward; the middle toe reaches lowest,
  // the side toes end ~10 px higher (they wrap around the branch curve).
  for (const [fx, yEnd] of [[495, ends.left], [570, ends.right]] as [number, number][]) {
    toe(fx - 26, fx - 34, yEnd - 10, 10);
    toe(fx, fx, yEnd, 0);
    toe(fx + 26, fx + 34, yEnd - 10, -10);
  }
};

// ---------------- perched ----------------
const drawPerched = (g: G, o: { blink?: boolean; alert?: boolean; bow?: boolean; fig?: boolean; turn?: number }) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  // NOTE: the tail is NOT drawn here any more; it lives on the separate
  // perchTail sprite behind the branch (drawPerchTail above).
  // NOTE: the legs and feet are NOT drawn here any more either; they live
  // on the separate perchLegs sprite behind the branch and the perchToes
  // sprite in front of it (drawPerchLegs / drawPerchToes above). The old
  // single-canvas feet drew the legs across the branch face and the toes
  // below its bottom edge, reading as piercing the branch (FEETFIX).
  // Body: a tapered torso (full chest, narrow rear), not a round ball.
  // Warm rim light on the sun side so the black body separates from dark
  // background trees.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  curve(g, [[585, 425], [695, 495], [715, 650], [705, 790], [610, 860], [490, 885], [405, 770], [370, 620], [430, 480]]);
  // Rim light: a short stroke following the chest front edge (the old
  // ellipse arc floated off the body silhouette).
  g.strokeStyle = "rgba(255,220,150,0.55)"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(700, 520); g.quadraticCurveTo(718, 650, 690, 790); g.stroke();
  // Belly: a MODEST cream underside (BIRDV3 compromise: the infographic
  // and the real bird show white underparts, the character sheet shows a
  // black belly, so the patch is smaller than the V2 patch and bigger
  // than the round-1 sliver). Fill only, no ink outline, fully inside the
  // body outline; the folded wing (drawn after this) covers its left part.
  g.fillStyle = CREAM;
  ellF(g, 565, 820, 120, 35, -0.08);
  // Back highlight: a short stroke following the upper back contour (the
  // old free-floating gloss arc read as a stray white scratch).
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(395, 620); g.quadraticCurveTo(415, 540, 438, 485); g.stroke();
  // Folded wing: a distinct shape on the body's flank, warm dark brown
  // (clearly lighter than the body black) so it separates, bigger than V3
  // (covers more of the flank, pointed bottom tip) with 4 scallop feather
  // rows, feather lines and a lighter top-edge highlight, like the sheet's
  // layered wing. Small white tips ON the wing's own bottom tip.
  g.fillStyle = WING_BLACK; g.strokeStyle = INK; g.lineWidth = 9;
  curve(g, [[520, 450], [400, 520], [362, 650], [350, 790], [385, 872], [448, 878], [500, 730]]);
  g.strokeStyle = "rgba(255,220,170,0.5)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(505, 465); g.quadraticCurveTo(440, 500, 395, 545); g.stroke();
  g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(460, 520); g.lineTo(420, 800); g.stroke();
  g.beginPath(); g.moveTo(485, 545); g.lineTo(455, 780); g.stroke();
  g.beginPath(); g.moveTo(435, 510); g.lineTo(395, 760); g.stroke();
  // Layered feather rows (character sheet): 4 scallop arcs across the
  // wing suggesting overlapping feather rows.
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(395, 590); g.quadraticCurveTo(430, 630, 472, 610); g.stroke();
  g.beginPath(); g.moveTo(385, 660); g.quadraticCurveTo(420, 700, 462, 680); g.stroke();
  g.beginPath(); g.moveTo(378, 730); g.quadraticCurveTo(412, 770, 452, 750); g.stroke();
  g.beginPath(); g.moveTo(380, 800); g.quadraticCurveTo(410, 835, 445, 820); g.stroke();
  g.fillStyle = TAIL_W;
  for (const [x, y] of [[398, 828], [416, 840], [430, 832]] as [number, number][]) {
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + 9, y + 3); g.lineTo(x + 4, y + 14); g.closePath(); g.fill();
  }
  // Neck up to the head (wide, so the head does not sit on a thin stalk).
  // GOLDEN-YELLOW like the cheek (character sheet): the golden throat
  // flows from the cheek down into the neck. The neck shape overlaps the
  // head ellipse by 40+ px at the top and the body by 40+ px at the bottom,
  // and it is stroked with explicit INK: the V3 pale line on the neck's
  // right side was the previous white wing-highlight stroke leaking into
  // this curve (strokeStyle was never reset to INK here).
  g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[500, 505], [590, 430], [645, 365], [665, 295], [595, 268], [535, 380], [472, 492]]);
  drawHead(g, 650, 290, 1, { blink: o.blink, alert: o.alert, bow: o.bow ? 0.38 : 0, fig: o.fig, turn: o.turn ?? 0 });
};

// ---------------- flying ----------------
// BIRDFIX round 2: the wing is a broad curved BLADE sweeping back from
// the shoulder, drawn as ONE filled shape with a single outline. The fan
// of quads still read as a black triangle with white blocks on its edge,
// because all five feathers radiated from one point. A blade with a smooth
// leading edge and a notched trailing edge reads as a wing. White tips are
// small fill-only triangles on the trailing edge near the tip, like the
// reference photo (black flight feathers, white tips).
// Wing tips per flap phase (near wing), in drawFlying canvas space.
const WING_TIPS: [number, number][] = [
  [400, 120], // 0: up (beat)
  [370, 260], // 1: mid-up
  [420, 710], // 2: down
  [380, 560], // 3: mid-down
];
// Far wing (the wing on the far side of the body): same blade at 0.65x,
// raised so it peeks above the body instead of sticking out sideways.
// Each far tip sits slightly higher and to the right of the near tip, so
// a sliver of the far wing shows from behind the near wing (the first
// version put the far tip almost on top of the near tip, so the far wing
// was completely hidden and the bird read as one-winged).
const FAR_TIPS: [number, number][] = [
  [470, 90],
  [430, 230],
  [480, 680],
  [440, 530],
];

// Draws one broad flight wing as a single curved blade sweeping back from
// the shoulder, with a smooth leading edge (bulging toward the front, the
// direction of flight) and a trailing edge with feather separations and
// small white primary tips.
const wingBlade = (g: G, sx: number, sy: number, tx: number, ty: number, bx: number, by: number, fill: string, tips: boolean) => {
  const dx = tx - sx, dy = ty - sy;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  // Perpendicular, flipped so it always points toward the front (+x,
  // the direction of flight): that side is the leading edge.
  let px = -uy, py = ux;
  if (px < 0) { px = -px; py = -py; }
  // Blade width: leading bulge 90 + trailing bow 50 = ~140 canvas px
  // chord for a ~430 px span (a real hornbill wing's chord is ~1/3 of
  // its span). The first blade used 75 + 30 and read as a thin spike.
  const cx1 = sx + dx * 0.5 + px * 90, cy1 = sy + dy * 0.5 + py * 90;
  const mx = (tx + bx) / 2 - px * 50, my = (ty + by) / 2 - py * 50;
  // Rounded tip: the leading edge ends a little short of the tip, a small
  // curve rounds over the tip, and the trailing edge starts a little short
  // on the other side, so the tip is blunt, not a sharp point.
  const lx = tx - ux * 15 + px * 15, ly = ty - uy * 15 + py * 15;
  const rx = tx - ux * 15 - px * 15, ry = ty - uy * 15 - py * 15;
  g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath();
  g.moveTo(sx, sy);
  g.quadraticCurveTo(cx1, cy1, lx, ly);
  g.quadraticCurveTo(tx, ty, rx, ry);
  g.quadraticCurveTo(mx, my, bx, by);
  g.closePath();
  g.fill(); g.stroke();
  // Feather separations: short lines from the trailing edge inward.
  g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 4;
  for (const k of [0.3, 0.5, 0.7]) {
    const ex = tx + (bx - tx) * k, ey = ty + (by - ty) * k;
    g.beginPath();
    g.moveTo(ex, ey);
    g.lineTo(ex + px * 30, ey + py * 30);
    g.stroke();
  }
  // White primary tips: broad fill-only triangles on the trailing edge
  // near the tip (character sheet: the flight wings are broadly
  // cream-tipped). Fill only, no ink outline: outlined quads read as
  // white blocks pasted on the wing.
  if (tips) {
    g.fillStyle = TAIL_W;
    for (const k of [0.15, 0.3, 0.45, 0.6]) {
      const ex = tx + (bx - tx) * k, ey = ty + (by - ty) * k;
      g.beginPath();
      g.moveTo(ex - px * 4, ey - py * 4);
      g.lineTo(ex - px * 40, ey - py * 40);
      g.lineTo(ex + ux * 18 - px * 20, ey + uy * 18 - py * 20);
      g.closePath();
      g.fill();
    }
  }
};
const drawFlying = (g: G, phase: number) => {
  g.clearRect(0, 0, 1500, 900);
  g.lineJoin = "round"; g.lineCap = "round";
  // Tail: very long, white with a black band near the tip, trailing
  // HORIZONTALLY left behind the body (not a blade hanging down). Drawn
  // first so the body overlaps its base and it reads attached.
  g.fillStyle = TAIL_W; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[480, 420], [300, 428], [120, 448], [45, 488], [60, 520], [150, 512], [320, 492], [480, 482]]);
  g.fillStyle = BLACK; g.lineWidth = 7; g.strokeStyle = INK;
  poly(g, [[140, 448], [100, 462], [100, 510], [140, 508]]);
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(450, 445); g.lineTo(90, 480); g.stroke();
  // Far wing: darker echo blade, raised so it peeks above the body.
  const [ftx, fty] = FAR_TIPS[phase];
  wingBlade(g, 640, 400, ftx, fty, 685, 470, FAR_WING, false);
  // Body: a tapered torpedo (full chest under the head, narrow rear),
  // mostly black; the cream is a clear underside patch per the
  // infographic's white belly patch (bigger than the round-1 sliver, still
  // well inside the body, hugging its bottom edge).
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  curve(g, [[880, 395], [720, 345], [500, 415], [440, 450], [480, 510], [600, 555], [860, 505]]);
  // Cream underside patch: fill only, no ink outline, fully inside the
  // body outline (BIRDV3: reduced like the perched patch, a modest
  // underside rather than a big white patch).
  g.fillStyle = CREAM;
  ellF(g, 700, 512, 150, 24, 0.02);
  // Near wing: broad blade sweeping up and back from the shoulder.
  const [ntx, nty] = WING_TIPS[phase];
  wingBlade(g, 680, 430, ntx, nty, 730, 510, BLACK, true);
  // Legs are tucked and hidden in flight (the old yellow stroke read as a
  // stray stick under the belly).
  drawHead(g, 920, 395, 0.9, {});
};

// ---------------- head close-up ----------------
const drawHeadClose = (g: G, blink: boolean) => {
  g.clearRect(0, 0, 900, 900);
  // PERCHFIX: NO neck or chest hint at the bottom any more. That golden
  // wedge, cut by the frame edge and half-covered by the subtitle, read as
  // a body cut off by mistake. This is a TRUE close-up: head only, drawn
  // bigger (scale 1.9, centred at 395,435) so crest and bill tip both fit
  // inside the canvas with a small margin. Geometry note: the head is
  // ~1.58x wider than tall, so with crest + bill tip fully in frame the
  // head can span ~90% of frame width and ~33% of frame height at most;
  // 45-50% height would need the bill cropped, so the bar is 90% width /
  // ~33% height with the chin above the subtitle.
  drawHead(g, 395, 435, 1.9, { blink });
};

// ---------------- carved casque (S5) ----------------
// The same casque as a traded carving: deep red with engraved gold swirls,
// dot rows and a dark incised outline, on a transparent ground (the dark
// cloth is a 3D plane behind it in world.ts).
const drawCarved = (g: G) => {
  g.clearRect(0, 0, 900, 760);
  g.lineJoin = "round"; g.lineCap = "round";
  // Soft shadow under the piece.
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.beginPath(); g.ellipse(450, 640, 300, 40, 0, 0, Math.PI * 2); g.fill();
  // Carved casque silhouette: the solid casque + a hint of bill base.
  const cas = g.createLinearGradient(150, 180, 750, 420);
  cas.addColorStop(0, CASQUE_DARK); cas.addColorStop(0.5, CASQUE); cas.addColorStop(1, CASQUE_LIT);
  g.fillStyle = cas; g.strokeStyle = "#3A0A10"; g.lineWidth = 12;
  curve(g, [[180, 420], [170, 260], [300, 170], [520, 160], [690, 220], [740, 320], [700, 420], [450, 470], [260, 460]]);
  // Worn pale tip, carved too.
  g.fillStyle = "#D8C890"; g.lineWidth = 8;
  curve(g, [[620, 210], [690, 220], [740, 320], [700, 380], [630, 300]]);
  // Engraved motif: gold swirls + dot rows, incised into the red.
  g.strokeStyle = "#E8C86A"; g.lineWidth = 6;
  const swirl = (cx: number, cy: number, r: number) => {
    g.beginPath();
    for (let a = 0; a <= Math.PI * 3.2; a += 0.2) {
      const rr = r * (a / (Math.PI * 3.2));
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  };
  swirl(330, 300, 62); swirl(510, 280, 52); swirl(420, 380, 44);
  g.strokeStyle = "#5A0E14"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(220, 380); g.quadraticCurveTo(450, 330, 680, 360); g.stroke();
  g.beginPath(); g.moveTo(240, 420); g.quadraticCurveTo(450, 380, 660, 400); g.stroke();
  g.fillStyle = "#E8C86A";
  for (let i = 0; i < 9; i++) {
    g.beginPath(); g.arc(250 + i * 48, 335 + Math.sin(i * 0.9) * 8, 6, 0, Math.PI * 2); g.fill();
  }
  // Carved rim highlight.
  g.strokeStyle = "rgba(255,220,140,0.5)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(180, 400); g.quadraticCurveTo(200, 260, 320, 185); g.stroke();
};

// ---------------- texture cache ----------------
const cache = new Map<BirdPose, THREE.CanvasTexture>();
export const birdTexture = (pose: BirdPose): THREE.CanvasTexture => {
  let t = cache.get(pose);
  if (t) return t;
  const fam = family(pose);
  const s = SIZES[fam];
  const cv = document.createElement("canvas");
  cv.width = s.cw; cv.height = s.ch;
  const g = cv.getContext("2d")!;
  g.lineJoin = "round"; g.lineCap = "round";
  if (pose === "perchTail") {
    drawPerchTail(g);
  } else if (pose === "perchLegs") {
    drawPerchLegs(g);
  } else if (pose in TOE_ENDS) {
    drawPerchToes(g, TOE_ENDS[pose]);
  } else if (fam === "perch") {
    drawPerched(g, {
      blink: pose === "perchBlink",
      alert: pose === "perchAlert",
      bow: pose === "perchBow",
      fig: pose === "perchFig",
      turn: pose === "perchAlert" ? -1 : 0,
    });
  } else if (fam === "head") {
    drawHeadClose(g, pose === "headBlink");
  } else if (fam === "fly") {
    drawFlying(g, Number(pose.slice(3)));
  } else {
    drawCarved(g);
  }
  t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(pose, t);
  return t;
};

/** Flap phase 0..3 from the frame (one full beat ~24 f, slow and rhythmic). */
export const flapPhase = (f: number) => Math.floor(f / 6) % 4;
/** Blink: 4-frame blink every ~3 s, quantised so the pool stays small. */
export const blinkAt = (f: number, seed: number) => {
  const c = Math.floor(f / 90) + seed;
  const local = f % 90;
  return c % 2 === 0 && local >= 40 && local < 44;
};
