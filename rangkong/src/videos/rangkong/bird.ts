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
  | "perchTail"
  | "perchFeet" | "perchFeet9" | "perchAlertFeet" | "perchFigFeet" | "perchBowFeet"
  | "perch34" | "perch34Blink"
  | "head" | "headBlink"
  | "headNeck" | "headNeckBlink"
  | "fly0" | "fly1" | "fly2" | "fly3"
  | "fly34_0" | "fly34_1" | "fly34_2" | "fly34_3"
  | "carve";

/** canvas size + world size (metres) per pose family. */
const SIZES: Record<string, { cw: number; ch: number; w: number; h: number }> = {
  perch: { cw: 1000, ch: 1200, w: 1.92, h: 2.3 },
  head: { cw: 900, ch: 900, w: 1.5, h: 1.5 },
  headNeck: { cw: 900, ch: 1500, w: 1.5, h: 2.5 },
  fly: { cw: 1500, ch: 900, w: 3.4, h: 2.04 },
  carve: { cw: 900, ch: 760, w: 2.2, h: 1.86 },
};
const family = (p: BirdPose) =>
  p.startsWith("perch") ? "perch" : p.startsWith("headNeck") ? "headNeck" : p.startsWith("head") ? "head" : p.startsWith("fly") ? "fly" : "carve";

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

// ---------------- three-quarter head (RETENSI fix round 2) ----------------
// A TRUE three-quarter head: the bird turns its face toward the camera.
// Built from character sheet v2's "3/4 Depan" view (the same locked design:
// flame casque red-orange + pale yellow front tip, cream-yellow bill, big
// dark eye with highlight, golden-yellow neck NO pouch, spiky black crest
// + orange tips, thick black outline, flat colour + cel shading). NOT a
// redesign: same palette, same shapes, only the VIEW changes.
// Differences from the profile drawHead: the head ellipse is wider (we see
// the front of the face), the casque is a broad frontal helmet, the bill is
// foreshortened (tip +178 instead of +252, angled down-right), the eye sits
// more central and looks at the camera, the cheek is broader and flows into
// the golden neck. `turn` is ignored (the head IS turned); `bow` pitches
// the whole head like drawHead. Used by the S01 f0 extreme close-up
// (perch34) and the S07 f900 head-turn beat (fly34_*).
const drawHead34 = (g: G, hx: number, hy: number, s: number, o: { blink?: boolean; alert?: boolean; bow?: number; fig?: boolean; turn?: number } = {}) => {
  g.save();
  g.translate(hx, hy);
  if (o.bow) g.rotate(o.bow);
  g.scale(s, s);
  g.translate(-hx, -hy);
  g.lineJoin = "round"; g.lineCap = "round";
  // Crest: same spiky black bristles fanning back from behind the casque,
  // orange-brown tips on the outer spikes (as in drawHead).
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
  // Head: black rounded shape, WIDER than the profile head (we see the
  // front of the face, not just its side).
  g.fillStyle = BLACK; g.lineWidth = 10;
  ell(g, hx, hy, 104, 88, 0.05);
  // Bill in TWO mandibles, FORESHORTENED: the head turned toward the
  // camera, so the bill points at the viewer and reads shorter on screen
  // (tip +178 instead of +252), angled down-right. Same colours and order
  // as drawHead: dark mouth first, upper mandible pale yellow, lower
  // mandible orange, thin gap between them.
  g.fillStyle = MOUTH; g.strokeStyle = MOUTH; g.lineWidth = 10;
  curve(g, [[hx + 5, hy - 38], [hx + 90, hy - 30], [hx + 160, hy - 2], [hx + 178, hy + 8], [hx + 170, hy + 22], [hx + 95, hy + 30], [hx + 8, hy + 22]]);
  const bilU = g.createLinearGradient(hx, hy - 40, hx + 180, hy + 8);
  bilU.addColorStop(0, BILL_UP); bilU.addColorStop(1, BILL_UP_TIP);
  g.fillStyle = bilU; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx + 5, hy - 42], [hx + 95, hy - 34], [hx + 160, hy - 8], [hx + 180, hy + 2], [hx + 174, hy + 12], [hx + 100, hy + 14], [hx + 8, hy + 10]]);
  const bilL = g.createLinearGradient(hx, hy + 16, hx + 170, hy + 30);
  bilL.addColorStop(0, BILL_LO); bilL.addColorStop(1, BILL_LO_TIP);
  g.fillStyle = bilL; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx + 8, hy + 14], [hx + 90, hy + 20], [hx + 155, hy + 24], [hx + 168, hy + 24], [hx + 162, hy + 32], [hx + 95, hy + 32], [hx + 12, hy + 28]]);
  // Brownish-red base near the face (character sheet), same as drawHead.
  g.fillStyle = BILL_BASE; g.strokeStyle = BILL_BASE; g.lineWidth = 10;
  poly(g, [[hx + 2, hy - 6], [hx + 52, hy + 0], [hx + 48, hy + 20], [hx + 4, hy + 16]]);
  // Casque: the big helmet as a BROAD FRONTAL panel (sheet "3/4 Depan"):
  // wide across the head, tall, the front face (right) showing the pale
  // yellow tip, the top edge sweeping back to the red rear near the eye.
  // Same gradient stops as drawHead (yellow front ~25%, orange middle,
  // red-orange to red at the back).
  const cas = g.createLinearGradient(hx + 110, hy - 110, hx - 75, hy - 110);
  cas.addColorStop(0, CASQUE_YEL); cas.addColorStop(0.25, CASQUE_ORG); cas.addColorStop(0.55, CASQUE_REDORG); cas.addColorStop(1, CASQUE);
  g.fillStyle = cas; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 72, hy - 30], [hx - 78, hy - 150], [hx - 40, hy - 172], [hx + 30, hy - 176], [hx + 85, hy - 155], [hx + 108, hy - 118], [hx + 112, hy - 70], [hx + 100, hy - 48], [hx + 40, hy - 40]]);
  // Worn front: a soft-edged paler zone on the front fifth of the block.
  // NO ink stroke on its inner edge: a straight vertical line there read
  // as a crack splitting the casque in the S02 close-up. The boundary is
  // a smooth curve, fill only.
  g.fillStyle = CASQUE_WORN;
  g.beginPath();
  g.moveTo(hx + 82, hy - 148);
  g.quadraticCurveTo(hx + 100, hy - 138, hx + 108, hy - 118);
  g.quadraticCurveTo(hx + 112, hy - 92, hx + 110, hy - 64);
  g.quadraticCurveTo(hx + 100, hy - 52, hx + 88, hy - 50);
  g.quadraticCurveTo(hx + 82, hy - 96, hx + 82, hy - 148);
  g.fill();
  // Casque texture: two short diagonal streaks, never vertical, low alpha.
  g.strokeStyle = "rgba(90,10,20,0.45)"; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-50, -140, 0, -122], [-5, -155, 45, -135]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Bare facial skin around the eye (the real bird has bare reddish skin
  // there), so the dark eye reads instead of vanishing on the black head.
  g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 4;
  curve(g, [[hx - 38, hy - 28], [hx + 2, hy - 38], [hx + 24, hy - 28], [hx + 20, hy + 0], [hx - 8, hy + 8], [hx - 36, hy - 4], [hx - 38, hy - 28]]);
  // Cheek + throat: GOLDEN-YELLOW, BROADER than the profile cheek (the
  // turned face shows more of the golden throat, flowing down into the
  // neck). Same dark throat stripes, fill only, outer edge inside the
  // head ellipse so a thin black crescent reads as the head outline.
  g.fillStyle = GOLD; g.strokeStyle = GOLD; g.lineWidth = 6;
  curve(g, [[hx + 70, hy + 6], [hx + 55, hy + 45], [hx + 25, hy + 68], [hx - 10, hy + 80], [hx - 42, hy + 58], [hx - 50, hy + 30], [hx - 25, hy + 26], [hx + 20, hy + 28], [hx + 70, hy + 6]]);
  g.strokeStyle = "rgba(70,35,10,0.75)"; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-20, 55, 12, 60], [-12, 64, 18, 68]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Eye: BIG and expressive (character sheet), more central on the turned
  // face, LOOKING AT THE CAMERA (highlight centred, not shifted to the
  // side). Same ring, dark and highlight as drawHead; blink = a line at
  // the same spot.
  const ex = hx - 8, ey = hy - 20;
  if (o.blink) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(ex - 14, ey); g.lineTo(ex + 14, ey); g.stroke();
  } else {
    g.strokeStyle = EYE_RING; g.lineWidth = 4;
    g.beginPath(); g.arc(ex, ey, 22, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#1A1210"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(ex, ey, o.alert ? 21 : 19, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.arc(ex + 6, ey - 6, 6, 0, Math.PI * 2); g.fill();
  }
  // Fig in the bill (S6, same pose as drawHead, at the foreshortened tip).
  if (o.fig) {
    g.strokeStyle = "#3a5a2c"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(hx + 196, hy - 10); g.lineTo(hx + 206, hy - 26); g.stroke();
    g.beginPath(); g.moveTo(hx + 206, hy - 26); g.lineTo(hx + 220, hy - 32); g.stroke();
    g.fillStyle = "#4a7a3a"; g.strokeStyle = INK; g.lineWidth = 4;
    ell(g, hx + 214, hy - 32, 14, 6, -0.5);
    ell(g, hx + 226, hy - 22, 12, 5, 0.4);
    g.fillStyle = "#C83A2A"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.ellipse(hx + 196, hy + 12, 20, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.beginPath(); g.arc(hx + 189, hy + 3, 5, 0, Math.PI * 2); g.fill();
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

// ---------------- perched feet, ON TOP of the branch ----------------
// FEETFIX V2 2026-12-07 (wowo, rejecting round 1: "kakinya harusnya di
// atas barang kayu, yg kamu buat malah terlihat seperti menembus batang
// kayu"). Round 1 split the feet across the branch (legs behind it, toes
// hanging down its FRONT face to just above the bottom edge). On the
// stills that reads as six long grey bars nailed through the wood: the
// toes are vertical lines crossing the whole branch face. The sheet's
// Bertengger pose does the opposite: short grey legs, feet flat ON the
// branch top, toes splayed ALONG the top edge, only the claw tips curling
// just over the front top edge. So round 2 is a different construction,
// not a shorter round 1:
// - ONE feet sprite, in FRONT of the branch at the body position
//   (world.ts setPerchFeet, renderOrder below the body sprite so the
//   body covers any foot part overlapping the body silhouette). No more
//   legs-behind / toes-in-front split: the whole foot (leg stub + toes +
//   contact shadow) is one unit on one canvas.
// - The leg ends AT the contact line and the toes lie ALONG it. The
//   contact line per foot is the branch top edge at that foot (measured
//   by analytic projection, validated against the stills: my projection
//   reproduces round 1's branch top/bottom table within 8 canvas px, and
//   the branch top-surface point under each foot projects to the same
//   line within 8 px), except where the top edge hides behind the body
//   (S04 left foot: top edge canvas y 839, body bottom 849), where the
//   contact line is the body bottom edge instead. Nothing of the feet
//   extends more than ~20 canvas px below the contact line, and the
//   lowest toe point stays inside the branch top third in every shot
//   (worst margin 4 canvas px, S04 left) and 60+ canvas px above the
//   branch bottom edge. The branch top edge line stays visible between
//   the toes and past the feet.
// - Toes per foot (PHOTO FORMULA, reference_assets/bird-feet, read
//   directly 2026-12-07: feet01 crow-claw macro, feet06 hornbill grey
//   feet, feet02 dark, feet04 treepie): 3 forward + 1 back, splayed on
//   the TOP surface of the branch, each toe ending in a DARK claw hook
//   that curls just over the front top edge and back up; the branch top
//   edge line stays visible BELOW the toes. No toe drops straight down
//   the front face on its own: in the first V2 render that read as a
//   detached grey dot on the face. Sheet v2 still wins on design (grey
//   feet, no pouch); the photos only supply the foot pose and formula.
// The body canvas (drawPerched) still draws NO legs or feet. Character
// design unchanged: grey legs/feet, same as the sheet.
//
// Ankle canvas y per feet pose: {left foot x 495, right foot x 570}.
// Body bottom edge is canvas y 849 (left) / 864 (right) in every perched
// shot (same drawing); the branch slope at the feet is
// (rightAnkle - leftAnkle) / 75. Ankle = max(branch top, body bottom).
const FEET: Record<string, { left: number; right: number }> = {
  perchFeet: { left: 878, right: 894 }, // S01: branch top 877 / 894
  perchFeet9: { left: 873, right: 893 }, // S09: branch top 871 / 893
  perchAlertFeet: { left: 849, right: 867 }, // S04: branch top 839 / 866, body bottom 849 / 864
  perchFigFeet: { left: 882, right: 894 }, // S06: branch top 884 / 896
  perchBowFeet: { left: 907, right: 874 }, // S08: branch top 909 / 875 (dead branch)
};
const BODY_BOTTOM: Record<string, number> = { left: 849, right: 864 };
const drawPerchFeet = (g: G, ankles: { left: number; right: number }) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  const m = (ankles.right - ankles.left) / 75; // branch slope at the feet
  // One toe: a stroked path along the branch top edge, ending in a DARK
  // claw hook that curls down just over the front top edge and back up.
  // INK under-stroke + LEG over-stroke, so the toe carries the
  // character's thick black outline against the brown branch; the claw
  // itself is INK only, like the dark claws in feet01/feet04, so it reads
  // as a claw instead of a grey blob. (x0, y0) is the toe root near the
  // ankle; (x1, y1) the toe tip; (hx, hy) the claw tip offset from it.
  // The claw dips ~7 px below the tip and back up, so the lowest foot
  // point stays ~11 px below the contact line at most, inside the branch
  // top third in every shot (see the projection table in the QA doc).
  const toe = (x0: number, y0: number, x1: number, y1: number, hx: number, hy: number) => {
    const path = () => {
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 2, x1, y1);
      g.stroke();
    };
    g.strokeStyle = INK; g.lineWidth = 12; path();
    g.strokeStyle = LEG; g.lineWidth = 8; path();
    g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo(x1 + hx * 0.6, y1 + 7, x1 + hx, y1 + hy);
    g.stroke();
  };
  for (const [fx, ankleY, bottomY] of [[495, ankles.left, BODY_BOTTOM.left], [570, ankles.right, BODY_BOTTOM.right]] as [number, number, number][]) {
    // Contact shadow ON the branch top surface, under the foot: a short
    // flat ellipse on the top strip, not on the face. Drawn first so the
    // foot sits on it. Kept small so it never merges the toes into a blob.
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.beginPath(); g.ellipse(fx, ankleY + 3, 24, 3.5, 0, 0, Math.PI * 2); g.fill();
    // Leg: a short stub from inside the body down to the ankle, ending AT
    // the contact line. Where the ankle is the body bottom edge (S04 left)
    // there is no visible leg: the body sits on the branch. The feet
    // sprite renders before the body sprite, so the body covers the leg
    // stub where it overlaps the body silhouette.
    if (ankleY > bottomY + 2) {
      g.strokeStyle = INK; g.lineWidth = 22;
      g.beginPath(); g.moveTo(fx, bottomY - 6); g.lineTo(fx, ankleY); g.stroke();
      g.strokeStyle = LEG; g.lineWidth = 16;
      g.beginPath(); g.moveTo(fx, bottomY - 6); g.lineTo(fx, ankleY); g.stroke();
    }
    // Ankle joint: a small grey dot joining leg and toes.
    g.fillStyle = LEG; g.strokeStyle = INK; g.lineWidth = 4;
    ell(g, fx, ankleY, 6, 5);
    // Four toes per foot, fanned ALONG the branch top edge like the
    // reference photos (feet01/feet02/feet04/feet06: 3 forward + 1 back,
    // toes splayed on the TOP surface, claws hooking over the front top
    // edge). Each toe starts from its own point around the ankle and runs
    // at its own height along the slope, so the toes stay separate instead
    // of merging into one grey blob; the forward toes spread +36/+29/+22
    // and the back toe -30, so the two feet keep a gap between them. The
    // lowest toe (+22, claw dip) ends ~11 px below the contact line; the
    // top edge line stays visible between the toes and past the feet.
    // DELETED: the old short front toe that dropped straight down 10 px
    // from the ankle. At render scale it rendered as a detached grey dot
    // ON the branch face (S08/S09), which reads as piercing at a glance.
    // Its job (a claw over the front edge) is now done by the dark claw
    // hooks at the end of each along-top toe, attached to the toe.
    toe(fx - 2, ankleY - 3, fx + 36, ankleY + 36 * m - 2, -5, -4);
    toe(fx + 1, ankleY, fx + 29, ankleY + 29 * m + 1, -5, -4);
    toe(fx + 4, ankleY + 3, fx + 22, ankleY + 22 * m + 4, -4, -4);
    toe(fx - 3, ankleY - 2, fx - 30, ankleY - 30 * m - 1, 5, -4);
  }
};

// ---------------- perched ----------------
const drawPerched = (g: G, o: { blink?: boolean; alert?: boolean; bow?: boolean; fig?: boolean; turn?: number; head34?: boolean }) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  // NOTE: the tail is NOT drawn here any more; it lives on the separate
  // perchTail sprite behind the branch (drawPerchTail above).
  // NOTE: the legs and feet are NOT drawn here any more either; they live
  // on the separate perchFeet sprite in front of the branch (drawPerchFeet
  // above): one unit per foot, legs ending at the branch top edge and toes
  // splayed along it, so the feet read as standing ON the branch (FEETFIX
  // V2). The round-1 split (legs behind the branch, toes hanging down its
  // front face) read as piercing the branch and is deleted.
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
  // RETENSI fix round 2: the three-quarter head (drawHead34) when the bird
  // faces the camera (S01 f0 close-up); otherwise the profile head.
  if (o.head34) drawHead34(g, 650, 290, 1, { blink: o.blink, alert: o.alert, bow: o.bow ? 0.38 : 0, fig: o.fig });
  else drawHead(g, 650, 290, 1, { blink: o.blink, alert: o.alert, bow: o.bow ? 0.38 : 0, fig: o.fig, turn: o.turn ?? 0 });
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
const drawFlying = (g: G, phase: number, head34 = false) => {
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
  // RETENSI fix round 2: the three-quarter head when the bird turns toward
  // the camera (S07 f900 beat); otherwise the profile head.
  // V2 POLISH 2026-12-07 (FIX 3): the f900 head turn did not read in the v1
  // video (bird small and distant, head ~130 px wide at 1080x1920), so the
  // turned head is drawn 1.15x here (was 0.9x, same as the profile head) in
  // the fly34_* poses only. Same locked design, same centre, only bigger,
  // so the casque, bill and eye on camera read at phone size. The profile
  // head and the S01 perch34 head are untouched.
  if (head34) drawHead34(g, 920, 395, 1.15, {});
  else drawHead(g, 920, 395, 0.9, {});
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
  // S02NECK: this head-only card stays for the S05 carving close-up only.
  // S02 uses drawHeadNeck below: wowo 2026-12-07 15:15 ("ini kepala doang
  // kurang leher jadinya aneh cuma kepala doang") - the head-only close-up
  // reads as a severed/floating head, so S02 gets its neck back.
  drawHead(g, 395, 435, 1.9, { blink });
};

// ---------------- head + neck (S02 only) ----------------
// S02NECK (wowo 2026-12-07 15:15): the golden neck flows from under the
// chin and EXITS the bottom edge of the frame, so the head is anchored and
// reads as "the bird continues below the frame". This is a NECK, not a
// body fragment: no chest, no wing, no belly, just the golden neck column
// leaving the frame (wowo's 11:51 complaint was a half-visible BODY, not
// a neck). Canvas is 900x1500 (taller than the 900x900 head card): the
// head is drawn at the same (395,435) so it maps to the identical world
// position, and the extra 600 px below the chin become the neck. The
// sprite is scaled (2.2, 3.667) and centred lower (y 3.44) in world.ts so
// the canvas bottom projects below the frame bottom at every frame of
// S02 (proj_rangkong.py: neck bottom y 108-112% at f172/f205/f238). The
// neck is drawn FIRST so its top tucks UNDER the head (no seam): the
// head ellipse + golden cheek cover it down to ~y 590, and the neck
// emerges below the chin.
const drawHeadNeck = (g: G, blink: boolean) => {
  g.clearRect(0, 0, 900, 1500);
  // Neck column: golden, thick ink outline, slight leftward slant (the
  // body sits behind-left of a right-facing profile head), gentle flare
  // toward the base. Top tucks under the chin (hidden behind the head);
  // bottom leaves the canvas at y 1500. Drawn with explicit path
  // commands (not curve()): the bottom edge must stay a straight line at
  // y 1500, a quadratic there would bow it up to ~y 1412 and shrink the
  // exit margin.
  g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath();
  g.moveTo(315, 545);
  g.quadraticCurveTo(300, 800, 275, 1150);
  g.lineTo(262, 1500);
  g.lineTo(498, 1500);
  g.lineTo(492, 1150);
  g.quadraticCurveTo(480, 800, 468, 545);
  g.closePath();
  g.fill(); g.stroke();
  // Throat stripes continue down the neck (character sheet: a few dark
  // throat stripes on the golden neck), following the slight slant.
  // They run to y 1495 so they exit with the neck, never stopping
  // mid-neck.
  g.strokeStyle = "rgba(70,35,10,0.75)"; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[355, 650, 338, 1495], [405, 650, 392, 1495]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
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
  } else if (pose in FEET) {
    drawPerchFeet(g, FEET[pose]);
  } else if (fam === "perch") {
    drawPerched(g, {
      blink: pose === "perchBlink" || pose === "perch34Blink",
      alert: pose === "perchAlert",
      bow: pose === "perchBow",
      fig: pose === "perchFig",
      turn: pose === "perchAlert" ? -1 : 0,
      head34: pose === "perch34" || pose === "perch34Blink",
    });
  } else if (fam === "head") {
    drawHeadClose(g, pose === "headBlink");
  } else if (fam === "headNeck") {
    drawHeadNeck(g, pose === "headNeckBlink");
  } else if (fam === "fly") {
    // RETENSI fix round 2: fly34_* poses carry the three-quarter head
    // (S07 f900 beat); the phase is the suffix after "fly34_".
    const is34 = pose.startsWith("fly34_");
    drawFlying(g, is34 ? Number(pose.slice(6)) : Number(pose.slice(3)), is34);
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
