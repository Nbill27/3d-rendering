// CHAR_RANGKONG_JANTAN: Helmeted Hornbill (Rhinoplax vigil), MALE, drawn in
// code on canvas, Ricks Clips style (flat colour, thick black outline,
// minimal face). No AI image, no pasted photo, no GLB.
//
// DESIGN (from wowo's photo + reference_internet.md, parent-verified
// 2026-12-07): solid casque deep red with a pale yellow worn front tip;
// bill yellow-orange with a paler yellow tip; throat pouch DEEP PINK-RED
// and wrinkled (NOT green: the green in wowo's photo is leaf reflection);
// upper body and wings glossy black; underparts pale cream; flight
// feathers black with WHITE tips; central tail VERY long, white with a
// black band near the tip; dark eye; coarse black crest with a
// brown-orange crown behind the casque.
//
// BIRDFIX 2026-12-07 (wowo: "masih banyak kecacatan di karakter burungnya"
// + "di bagian-bagian paruh masih kurang rapih ga sesuai sama aslinya").
// BEAK REBUILT FIRST: the casque is now a TALL block (height ~67% of its
// length, flat top sloping gently to a steep front face) with the worn tip
// as a soft-edged zone (no straight vertical edge, so no fake crack
// splitting the casque); the bill is deeper at the base with a gentle
// downcurve and a rounded tip; the bill is drawn FIRST and the casque over
// its top-rear, so the helmet sits on the bill with ONE clean seam; the
// pouch is a smaller teardrop with vertical wrinkles, darker to counter
// the sprite brightening; the eye sits on a bare-skin patch so the dark
// eye reads instead of vanishing on the black head; the crown is a small
// feather tuft, not a solid blob; the crest is shorter.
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
const INK = "#0B0B0B";
const CASQUE = "#B81E2E"; const CASQUE_DARK = "#8E1420"; const CASQUE_LIT = "#D83242";
const CASQUE_TIP = "#E0C888";
const BILL = "#F2A81C"; const BILL_TIP = "#F5D020";
const POUCH = "#9C1E3C"; const POUCH_DARK = "#6E1226";
const SKIN = "#B84A58";
const BLACK = "#161210";
const WING_BLACK = "#2A2118";
const FAR_WING = "#241A12";
const CREAM = "#F2E8D0";
const TAIL_W = "#F5F2E8";
const CROWN = "#B45A1E";
const LEG = "#E8A81C";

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
// casque sitting on top of it (one clean seam), then the skin patch, pouch
// and eye. The old order (casque first, bill over it) cut the casque's
// bottom edge with the bill's top edge and left the pale tip floating.
const drawHead = (g: G, hx: number, hy: number, s: number, o: { blink?: boolean; alert?: boolean; bow?: number; fig?: boolean; turn?: number } = {}) => {
  g.save();
  g.translate(hx, hy);
  if (o.bow) g.rotate(o.bow);
  g.scale(s, s);
  g.translate(-hx, -hy);
  g.lineJoin = "round"; g.lineCap = "round";
  // Crest: short coarse black bristles fanning back from behind the casque
  // (shorter than before: the old spikes read as a mohawk).
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 9;
  poly(g, [[hx - 90, hy - 45], [hx - 140, hy - 140], [hx - 100, hy - 92], [hx - 122, hy - 155], [hx - 82, hy - 98], [hx - 88, hy - 140], [hx - 48, hy - 88]]);
  // Crown: a small tuft of brown-orange feathers behind the casque rear
  // (not a solid blob).
  g.fillStyle = CROWN; g.strokeStyle = INK; g.lineWidth = 5;
  ell(g, hx - 62, hy - 118, 26, 14, -0.6);
  g.strokeStyle = CROWN; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-58, -108, -92, -132], [-52, -116, -82, -142], [-66, -104, -98, -118]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Head: black rounded shape.
  g.fillStyle = BLACK; g.lineWidth = 10;
  ell(g, hx, hy, 92, 85, 0.08);
  // Bill FIRST: long, yellow-orange, deeper at the base, gently downcurved
  // to a rounded tip. The casque is drawn over its top-rear next.
  const bil = g.createLinearGradient(hx, hy - 40, hx + 250, hy + 20);
  bil.addColorStop(0, BILL); bil.addColorStop(1, BILL_TIP);
  g.fillStyle = bil; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 15, hy - 44], [hx + 120, hy - 32], [hx + 232, hy + 2], [hx + 250, hy + 14], [hx + 232, hy + 30], [hx + 120, hy + 38], [hx - 8, hy + 28]]);
  // Mouth line: follows the bill's gentle downcurve.
  g.strokeStyle = "rgba(90,50,5,0.8)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(hx + 22, hy + 8); g.quadraticCurveTo(hx + 130, hy + 20, hx + 228, hy + 16); g.stroke();
  // Casque: TALL solid block sitting on top of the bill. Flat top sloping
  // gently down to a steep front face; height ~67% of its length, like the
  // real bird and like the carved casque in S5. Its bottom edge is the one
  // clean seam where the helmet meets the bill.
  const cas = g.createLinearGradient(hx - 60, hy - 165, hx + 115, hy - 50);
  cas.addColorStop(0, CASQUE_DARK); cas.addColorStop(0.5, CASQUE); cas.addColorStop(1, CASQUE_LIT);
  g.fillStyle = cas; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 72, hy - 32], [hx - 68, hy - 150], [hx - 30, hy - 163], [hx + 92, hy - 142], [hx + 118, hy - 118], [hx + 124, hy - 58], [hx + 96, hy - 48]]);
  // Worn front tip: a soft-edged pale zone on the front fifth of the
  // block. NO ink stroke on its inner edge: a straight vertical line there
  // read as a crack splitting the casque in the S02 close-up. The boundary
  // is a smooth curve, fill only.
  g.fillStyle = CASQUE_TIP;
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
  // Kept small and tight around the eye (the first version read as a pink
  // mask) and below the casque seam so it never covers the seam line.
  g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 4;
  curve(g, [[hx - 18, hy - 28], [hx + 14, hy - 34], [hx + 30, hy - 24], [hx + 24, hy + 0], [hx - 2, hy + 4], [hx - 20, hy - 8], [hx - 18, hy - 28]]);
  // Throat pouch: a smaller teardrop hanging from the chin, vertical
  // wrinkles (the old flat rectangle with horizontal lines read as a tag).
  // Darker than the card value to counter the sprite brightening.
  g.fillStyle = POUCH; g.strokeStyle = INK; g.lineWidth = 9;
  curve(g, [[hx - 2, hy + 28], [hx + 38, hy + 42], [hx + 62, hy + 62], [hx + 58, hy + 100], [hx + 40, hy + 118], [hx + 14, hy + 108], [hx - 6, hy + 78]]);
  g.strokeStyle = POUCH_DARK; g.lineWidth = 4;
  for (const [x0, y0, x1, y1] of [[10, 55, 14, 88], [28, 62, 30, 96], [44, 58, 42, 86]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.quadraticCurveTo(hx + (x0 + x1) / 2 + 4, hy + (y0 + y1) / 2 + 4, hx + x1, hy + y1); g.stroke();
  }
  // Eye: dark, on the bare skin, with a clear glint; alert = wider; blink = a line.
  const ex = hx + 6 + (o.turn ?? 0) * 6, ey = hy - 18;
  if (o.blink) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(ex - 14, ey); g.lineTo(ex + 14, ey); g.stroke();
  } else {
    g.fillStyle = "#1A1210"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(ex, ey, o.alert ? 16 : 14, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.arc(ex + 5, ey - 5, 5, 0, Math.PI * 2); g.fill();
  }
  // Fig in the bill (S6): a red fig pinched at the bill tip.
  if (o.fig) {
    g.fillStyle = "#C83A2A"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.arc(hx + 238, hy + 12, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.beginPath(); g.arc(hx + 230, hy + 4, 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#3a5a2c"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(hx + 238, hy - 12); g.lineTo(hx + 246, hy - 26); g.stroke();
  }
  g.restore();
};

// ---------------- perched ----------------
const drawPerched = (g: G, o: { blink?: boolean; alert?: boolean; bow?: boolean; fig?: boolean; turn?: number }) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  // Tail: VERY long, white with a black band near the tip, trailing
  // down-left from the body at the body's own rear angle (not a separate
  // white sock). Drawn first (behind the body) with its base tucked under
  // the body so it reads attached. A darker second feather behind it.
  g.fillStyle = FAR_WING; g.strokeStyle = INK; g.lineWidth = 9;
  curve(g, [[478, 752], [362, 862], [258, 992], [228, 1068], [238, 1128], [272, 1138], [328, 1048], [398, 948], [508, 812]]);
  g.fillStyle = TAIL_W; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[450, 765], [335, 875], [230, 1005], [200, 1080], [210, 1140], [245, 1150], [300, 1060], [370, 960], [480, 825]]);
  // Black band near the tail tip (last ~20%, across the tail, inset so
  // its ink edge never pokes outside the tail silhouette).
  g.fillStyle = BLACK; g.lineWidth = 7; g.strokeStyle = INK;
  poly(g, [[323, 1020], [303, 1046], [259, 1011], [281, 983]]);
  // Feather shaft line down the tail.
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(430, 820); g.lineTo(250, 1080); g.stroke();
  // Legs + feet gripping the branch (branch is 3D in world.ts; feet sit at y ~960).
  g.strokeStyle = LEG; g.lineWidth = 18;
  g.beginPath(); g.moveTo(500, 880); g.lineTo(495, 955); g.stroke();
  g.beginPath(); g.moveTo(565, 880); g.lineTo(570, 955); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 7;
  for (const [x, y] of [[495, 955], [570, 955]] as [number, number][]) {
    for (const a of [-0.7, 0, 0.7]) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 28, y + 24); g.stroke();
    }
  }
  // Body: a tapered torso (full chest, narrow rear), not a round ball.
  // Warm rim light on the sun side so the black body separates from dark
  // background trees.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  curve(g, [[585, 425], [695, 495], [715, 650], [705, 790], [610, 860], [490, 885], [405, 770], [370, 620], [430, 480]]);
  // Rim light: a short stroke following the chest front edge (the old
  // ellipse arc floated off the body silhouette).
  g.strokeStyle = "rgba(255,220,150,0.55)"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(700, 520); g.quadraticCurveTo(718, 650, 690, 790); g.stroke();
  // Belly: a thin pale cream sliver hugging the very bottom edge of the
  // body (the real bird is mostly black with limited cream underparts).
  // Fill only, no ink outline, and flat: a full ellipse read as a separate
  // white egg even without an outline, because its top edge cut across
  // the body. Fully inside the body outline.
  g.fillStyle = CREAM;
  ellF(g, 570, 848, 120, 18, -0.08);
  // Back highlight: a short stroke following the upper back contour (the
  // old free-floating gloss arc read as a stray white scratch).
  g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(395, 620); g.quadraticCurveTo(415, 540, 438, 485); g.stroke();
  // Folded wing: a distinct shape on the body's flank, warm dark brown
  // (clearly lighter than the body black) so it separates, with feather
  // lines and small white tips ON the wing's own bottom tip (never on the
  // belly, never on the branch, so they can no longer read as white feet).
  // The tips are small fill-only triangles: the outlined quads read as
  // white dice on the branch.
  g.fillStyle = WING_BLACK; g.strokeStyle = INK; g.lineWidth = 9;
  curve(g, [[505, 465], [410, 540], [375, 670], [360, 780], [400, 845], [450, 850], [485, 720]]);
  g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(460, 520); g.lineTo(420, 770); g.stroke();
  g.beginPath(); g.moveTo(482, 545); g.lineTo(452, 750); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(375, 670); g.quadraticCurveTo(360, 780, 400, 845); g.stroke();
  g.fillStyle = TAIL_W;
  for (const [x, y] of [[394, 800], [412, 812], [424, 804]] as [number, number][]) {
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + 9, y + 3); g.lineTo(x + 4, y + 14); g.closePath(); g.fill();
  }
  // Neck up to the head (wide, so the head does not sit on a thin stalk).
  g.fillStyle = BLACK; g.lineWidth = 10;
  curve(g, [[505, 480], [585, 425], [640, 360], [660, 300], [600, 290], [545, 385], [485, 475]]);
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
  // White primary tips: small fill-only triangles on the trailing edge
  // near the tip. Fill only, no ink outline: outlined quads read as
  // white blocks pasted on the wing.
  if (tips) {
    g.fillStyle = TAIL_W;
    for (const k of [0.18, 0.32, 0.46]) {
      const ex = tx + (bx - tx) * k, ey = ty + (by - ty) * k;
      g.beginPath();
      g.moveTo(ex - px * 4, ey - py * 4);
      g.lineTo(ex - px * 26, ey - py * 26);
      g.lineTo(ex + ux * 16 - px * 14, ey + uy * 16 - py * 14);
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
  // mostly black; the cream is only a thin underside crescent.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  curve(g, [[880, 395], [720, 345], [500, 415], [440, 450], [480, 510], [600, 555], [860, 505]]);
  // Thin cream underside: a flat fill-only sliver hugging the body's
  // bottom edge. The earlier full ellipse read as a separate white egg
  // even without an outline, because its top edge cut across the body.
  g.fillStyle = CREAM;
  ellF(g, 700, 518, 150, 16, 0.02);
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
  // A hint of black neck + cream chest at the bottom edge, so the head is
  // not floating in empty space.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  curve(g, [[300, 900], [340, 720], [560, 720], [620, 900]]);
  // Chest hint below the head: a flat cream shape, fill only so it reads
  // as the chest, not a separate white mound.
  g.fillStyle = CREAM;
  ellF(g, 450, 885, 130, 70, 0);
  drawHead(g, 430, 420, 1.65, { blink });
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
  if (fam === "perch") {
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
