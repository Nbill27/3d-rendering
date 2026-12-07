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
const CASQUE_TIP = "#E8D9A0";
const BILL = "#F2A81C"; const BILL_TIP = "#F5D020";
const POUCH = "#B8284A"; const POUCH_DARK = "#7E1A32";
const BLACK = "#161210";
const CREAM = "#F2E8D0";
const TAIL_W = "#F5F2E8";
const CROWN = "#B45A1E";
const LEG = "#E8A81C";

type G = CanvasRenderingContext2D;
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); g.stroke();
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
const drawHead = (g: G, hx: number, hy: number, s: number, o: { blink?: boolean; alert?: boolean; bow?: number; fig?: boolean; turn?: number } = {}) => {
  g.save();
  g.translate(hx, hy);
  if (o.bow) g.rotate(o.bow);
  g.scale(s, s);
  g.translate(-hx, -hy);
  g.lineJoin = "round"; g.lineCap = "round";
  // Crest: coarse black spikes behind the casque + brown-orange crown.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 9;
  poly(g, [[hx - 95, hy - 40], [hx - 150, hy - 150], [hx - 105, hy - 95], [hx - 130, hy - 190], [hx - 75, hy - 105], [hx - 80, hy - 170], [hx - 35, hy - 95]]);
  g.fillStyle = CROWN; g.lineWidth = 7;
  ell(g, hx - 55, hy - 88, 42, 26, -0.5);
  // Head: black rounded shape.
  g.fillStyle = BLACK; g.lineWidth = 10;
  ell(g, hx, hy, 95, 88, 0.1);
  // Casque: solid deep-red block above the bill, highest at the back and
  // sloping down toward the front tip, merged into the head (not a hat
  // sitting on top). The single most important shape.
  const cas = g.createLinearGradient(hx - 60, hy - 140, hx + 120, hy - 60);
  cas.addColorStop(0, CASQUE_DARK); cas.addColorStop(0.45, CASQUE); cas.addColorStop(1, CASQUE_LIT);
  g.fillStyle = cas; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 68, hy - 30], [hx - 75, hy - 110], [hx - 10, hy - 138], [hx + 70, hy - 118], [hx + 122, hy - 78], [hx + 128, hy - 48], [hx - 10, hy - 40]]);
  // Worn front tip: a small pale yellow patch on the front third, not a big block.
  g.fillStyle = CASQUE_TIP; g.lineWidth = 7;
  curve(g, [[hx + 88, hy - 112], [hx + 122, hy - 78], [hx + 128, hy - 48], [hx + 92, hy - 52]]);
  // Casque texture: a few darker red streaks, never glossy-flat.
  g.strokeStyle = "rgba(90,10,20,0.55)"; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-40, -120, 10, -105], [-10, -132, 45, -115], [30, -100, 75, -88]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.lineTo(hx + x1, hy + y1); g.stroke();
  }
  // Bill: long, yellow-orange, paler yellow tip, slight downward curve.
  const bil = g.createLinearGradient(hx, hy - 40, hx + 250, hy + 40);
  bil.addColorStop(0, BILL); bil.addColorStop(1, BILL_TIP);
  g.fillStyle = bil; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[hx - 10, hy - 38], [hx + 150, hy - 22], [hx + 235, hy + 6], [hx + 245, hy + 28], [hx + 150, hy + 42], [hx - 5, hy + 30]]);
  // Mouth line.
  g.strokeStyle = "rgba(90,50,5,0.8)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(hx + 20, hy + 12); g.quadraticCurveTo(hx + 130, hy + 22, hx + 225, hy + 20); g.stroke();
  // Throat pouch: deep pink-red, wrinkled, hanging below the bill.
  g.fillStyle = POUCH; g.strokeStyle = INK; g.lineWidth = 9;
  curve(g, [[hx - 28, hy + 30], [hx + 25, hy + 55], [hx + 80, hy + 68], [hx + 98, hy + 105], [hx + 60, hy + 135], [hx + 0, hy + 122], [hx - 38, hy + 85]]);
  g.strokeStyle = POUCH_DARK; g.lineWidth = 5;
  for (const [x0, y0, x1, y1] of [[-8, 62, 50, 78], [8, 88, 62, 100], [20, 110, 60, 118]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(hx + x0, hy + y0); g.quadraticCurveTo(hx + (x0 + x1) / 2 + 8, hy + (y0 + y1) / 2 + 6, hx + x1, hy + y1); g.stroke();
  }
  // Eye: dark, with a white glint; alert = wider; blink = a line.
  const ex = hx + 8 + (o.turn ?? 0) * 6, ey = hy - 18;
  if (o.blink) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(ex - 14, ey); g.lineTo(ex + 14, ey); g.stroke();
  } else {
    g.fillStyle = "#1A1210"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(ex, ey, o.alert ? 17 : 13, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.arc(ex + 5, ey - 5, 4, 0, Math.PI * 2); g.fill();
  }
  // Fig in the bill (S6): a red fig pinched at the bill tip.
  if (o.fig) {
    g.fillStyle = "#C83A2A"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.arc(hx + 232, hy + 8, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.beginPath(); g.arc(hx + 224, hy, 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#3a5a2c"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(hx + 232, hy - 24); g.lineTo(hx + 240, hy - 38); g.stroke();
  }
  g.restore();
};

// ---------------- perched ----------------
const drawPerched = (g: G, o: { blink?: boolean; alert?: boolean; bow?: boolean; fig?: boolean; turn?: number }) => {
  g.clearRect(0, 0, 1000, 1200);
  g.lineJoin = "round"; g.lineCap = "round";
  // Tail: VERY long, white with a black band near the tip, trailing
  // down-left from the body. Drawn first (behind the body).
  g.fillStyle = TAIL_W; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[430, 780], [300, 900], [210, 1030], [185, 1150], [230, 1165], [300, 1050], [390, 930], [470, 830]]);
  // Black band near the tail tip.
  g.fillStyle = BLACK; g.lineWidth = 8;
  curve(g, [[252, 968], [212, 1032], [196, 1102], [238, 1112], [268, 1040], [292, 984]]);
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(300, 920); g.lineTo(230, 1080); g.stroke();
  // Legs + feet gripping the branch (branch is 3D in world.ts; feet sit at y ~960).
  g.strokeStyle = LEG; g.lineWidth = 16;
  g.beginPath(); g.moveTo(500, 880); g.lineTo(495, 955); g.stroke();
  g.beginPath(); g.moveTo(565, 880); g.lineTo(570, 955); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 7;
  for (const [x, y] of [[495, 955], [570, 955]] as [number, number][]) {
    for (const a of [-0.7, 0, 0.7]) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 26, y + 22); g.stroke();
    }
  }
  // Body: plump, black above, pale cream belly (a low crescent, not a
  // round ball); warm rim light on the sun side so the black body
  // separates from dark background trees.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  ell(g, 540, 640, 210, 260, -0.12);
  g.strokeStyle = "rgba(255,220,150,0.55)"; g.lineWidth = 7;
  g.beginPath(); g.ellipse(540, 640, 208, 258, -0.12, -1.0, 1.0); g.stroke();
  g.fillStyle = CREAM; g.lineWidth = 9;
  ell(g, 565, 805, 165, 95, -0.1);
  // Gloss highlight on the back.
  g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 7;
  g.beginPath(); g.ellipse(480, 480, 120, 130, -0.4, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
  // Folded wing: black, sweeping down the rear, white-tipped primaries.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[470, 470], [360, 560], [330, 720], [360, 860], [430, 880], [470, 760], [500, 600], [520, 480]]);
  // Light edge along the wing's lower rim so the black wing separates from
  // the black body.
  g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(345, 700); g.quadraticCurveTo(360, 830, 425, 875); g.stroke();
  g.fillStyle = TAIL_W; g.lineWidth = 7; g.strokeStyle = INK;
  for (let i = 0; i < 3; i++) {
    const x = 348 + i * 34, y = 812 + i * 20;
    poly(g, [[x, y], [x + 30, y + 10], [x + 14, y + 58], [x - 10, y + 38]]);
  }
  // Neck up to the head.
  g.fillStyle = BLACK; g.lineWidth = 10;
  curve(g, [[520, 460], [590, 420], [640, 360], [660, 300], [600, 290], [560, 380], [500, 470]]);
  drawHead(g, 650, 290, 1, { blink: o.blink, alert: o.alert, bow: o.bow ? 0.38 : 0, fig: o.fig, turn: o.turn ?? 0 });
};

// ---------------- flying ----------------
// FIX 4c: the wing is a FAN of five overlapping tapered feathers radiating
// from the shoulder, each with a SMALL white tip (last 20%). FIX 4b made
// the feathers thin, too separated (13 deg apart) and the white tips too
// big (38% of the feather), so the wing read as five white sticks / a
// peacock crest. Now the feathers are wider (44 px at the base) and closer
// (11 deg apart) so they overlap into one broad wing surface with only
// the tips separated, and the white is a modest tip like the reference
// photo (black flight feathers, white tips). Base angles per flap phase:
// up-forward, mid-up, down, mid-down. The far wing is a darker echo fan,
// raised higher and shorter, behind the body.
const WING_BASE = [-70, -50, 60, 20];
const WING_LEN = [410, 400, 420, 380];
const featherFan = (g: G, sx: number, sy: number, baseDeg: number, len: number, fill: string, tipFill: string | null) => {
  for (let i = 0; i < 5; i++) {
    const a = ((baseDeg + (i - 2) * 11) * Math.PI) / 180;
    const dx = Math.cos(a), dy = Math.sin(a);
    const px = -dy, py = dx;
    const wB = 44, wT = 22;
    const txp = sx + dx * len, typ = sy + dy * len;
    g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 8;
    poly(g, [[sx + px * wB, sy + py * wB], [txp + px * wT, typ + py * wT], [txp - px * wT, typ - py * wT], [sx - px * wB, sy - py * wB]]);
    if (tipFill) {
      const k = 0.8, wK = wB + (wT - wB) * k, wTip = wT * 0.85;
      const mx = sx + dx * len * k, my = sy + dy * len * k;
      g.fillStyle = tipFill; g.lineWidth = 6;
      poly(g, [[mx + px * wK, my + py * wK], [txp + px * wTip, typ + py * wTip], [txp - px * wTip, typ - py * wTip], [mx - px * wK, my - py * wK]]);
    }
  }
};
const drawFlying = (g: G, phase: number) => {
  g.clearRect(0, 0, 1500, 900);
  g.lineJoin = "round"; g.lineCap = "round";
  // Tail: very long, white with black band, trailing left.
  g.fillStyle = TAIL_W; g.strokeStyle = INK; g.lineWidth = 10;
  curve(g, [[430, 430], [260, 470], [120, 540], [70, 610], [120, 630], [260, 580], [400, 520], [470, 470]]);
  g.fillStyle = BLACK; g.lineWidth = 8;
  curve(g, [[180, 500], [120, 540], [95, 585], [140, 600], [185, 555], [215, 520]]);
  // Far wing: darker echo fan, raised higher and shorter, behind the body.
  featherFan(g, 615, 395, WING_BASE[phase] - 30, 300, "#241A12", null);
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  ell(g, 700, 450, 265, 132, 0.04);
  g.fillStyle = CREAM; g.lineWidth = 9;
  ell(g, 720, 505, 225, 88, 0.04);
  // Near wing: broad feather fan from the shoulder, white-tipped primaries.
  featherFan(g, 680, 430, WING_BASE[phase], WING_LEN[phase], BLACK, TAIL_W);
  // Gloss on the shoulder.
  g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 7;
  g.beginPath(); g.ellipse(640, 400, 110, 60, -0.3, Math.PI * 0.9, Math.PI * 1.6); g.stroke();
  // Tucked legs.
  g.strokeStyle = LEG; g.lineWidth = 10;
  g.beginPath(); g.moveTo(700, 560); g.lineTo(730, 590); g.stroke();
  drawHead(g, 950, 380, 0.82, {});
};

// ---------------- head close-up ----------------
const drawHeadClose = (g: G, blink: boolean) => {
  g.clearRect(0, 0, 900, 900);
  // A hint of black neck + cream chest at the bottom edge, so the head is
  // not floating in empty space.
  g.fillStyle = BLACK; g.strokeStyle = INK; g.lineWidth = 11;
  curve(g, [[300, 900], [340, 720], [560, 720], [620, 900]]);
  g.fillStyle = CREAM; g.lineWidth = 9;
  ell(g, 450, 880, 150, 90, 0);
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
