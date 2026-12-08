// CHARACTERS for UJANGKEJU DAN BAJU KDM: the people of the story, drawn from code.
// DESIGN REBUILD, fix round 3 (wowo decision 2026-12-08 22:09 WIB): the
// character DRAWING returns to the old cast system of the Papua / Ratu
// Shima / Keumalahayati / Candi Sukuh videos, built on the helpers in
// toon.ts (headBlob / blobPts superellipse bean heads, shadedFill /
// gradFill / inkRing, taper brows, curve limbs). Round bean heads wider
// than tall (headBlob a 118, H/W 0.94), half-closed eyes by default
// (heavy lids, short horizontal lines, NO white glint), thin tapered
// brows, no nose, volumed bean torsos, thick arms with elbow bends,
// REAL hands with fingers as the default hand shape, thick legs with
// knees, calves and shaped feet. Head 45-50 percent of body height
// (already in the old band; heads are NOT enlarged). The Ricks look
// stays for graphics and world only. Design space 600 x 1000, feet at
// y 975, like bodyFront in toon.ts, so a drawing fills ~85 percent of
// the canvas height and the cast.ts BODY billboard (600 x 1000 units,
// SU 0.00216) carries it at scale 1. Roles are story characters, never
// portraits of real people: the janda is a generic beautiful village
// widow (wowo's "goyounjung" is a design cue only, never a likeness
// or a photo).
// Fill colours stay below the BloomEffect luminance threshold 0.55
// (Trulek batch 4 lesson): pale skin and light blue are kept muted so
// nothing blooms into a glowing blob.
// Acting (fix rounds 1b/2, kept): every pose has lean + weight shift +
// contrapposto + head tilt, hand acting on the stressed word, and an
// expression change per beat; never the same upright default stance
// twice in a row. Lean shifts the torso top and the head sideways
// (hips stay); tilt rotates the whole head about the neck via Pen.rot;
// dip slides the face features down (bowed, nod) or up (chin up)
// inside the head. Fix round 3 amplifies lean/tilt (minimums about
// 28 px / 12 deg, key poses 30-40 px / 14-18 deg) because the round 2
// values did not read in the renders.
import { Pen, blobPts, headBlob, mix, mul, thickAngle } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const INK = "#241726";
const SKIN_PALE = "#EFD9BE";
const SKIN_WARM = "#C98A5A";
const SKIN_TAN = "#D9A878";
const SHIRT_KDM = "#7A9AC0";
const SHIRT_KDM_DARK = "#1E2A44";
const PANTS_NAVY = "#2E3440";
const KEBAYA_PINK = "#B85A7A";
const SARONG_DARK = "#3A2A33";
const SHIRT_CHECK = "#8A6E3A";
const SARONG_BROWN = "#5A3A28";
const CAP_BROWN = "#5A4630";
const HAIR_DARK = "#1E1A24";
const HAIR_SHORT = "#20242A";
const MOUTH_DARK = "#5A2018";
const GOLD = "#C9A227";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;
const LIGHT = rad(-120);
const THICK = thickAngle(LIGHT);

/** smooth curve from a through (near) k to b, as a polyline (toon.ts). */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

/** tapered stroke, thick end at a: brows (toon.ts). */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

export type RoleCfg = {
  skin: string; shirt: string; pants: string;
  hair: "short" | "long" | "cap"; kebaya?: boolean; check?: boolean; seed: number;
};
export const ROLES: Record<CharRole, RoleCfg> = {
  // Ujangkeju: light blue KDM shirt (the story prop, "KDM" on the chest),
  // dark navy pants, sandals, short dark hair. Same outfit every shot.
  ujangkeju: { skin: SKIN_TAN, shirt: SHIRT_KDM, pants: PANTS_NAVY, hair: "short", seed: 11 },
  // Janda: long dark hair past the shoulders, soft pink kebaya, dark sarong.
  janda: { skin: SKIN_PALE, shirt: KEBAYA_PINK, pants: SARONG_DARK, hair: "long", kebaya: true, seed: 23 },
  // Tetangga: brown cap, checkered shirt, brown sarong, bare feet.
  tetangga: { skin: SKIN_WARM, shirt: SHIRT_CHECK, pants: SARONG_BROWN, hair: "cap", check: true, seed: 37 },
};

export type Expr = "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy" | "surprised" | "half" | "grin" | "sheepish" | "sweet" | "scheming" | "laugh" | "hopeful" | "amused" | "bored" | "biggrin" | "listen";

/** old-cast face (toon.ts faceFront geometry, adapted): u = 1 percent of
 *  the head path width W (236). Eyes 26u apart (13u each side of the
 *  centre line), brows 20u above the eyes, mouth 20u below the eyes,
 *  everything slid toward the facing side. DEFAULT eye is "lid": a
 *  half-ellipse 7u x 6u (0-180 deg) plus a lid stroke 3.8u, NO white
 *  glint. Wide round eyes ONLY for "surprised" (S21 startle) and
 *  "hopeful" (S20 hope). Brows are taper() strokes 5u to 2.5u, about
 *  17u long. No nose, no blush, no catchlights. */
const face = (p: Pen, cx: number, cy: number, expr: Expr, lashes = false, facing = 0) => {
  const u = 236 / 100, fx = cx + 7 * u * facing, mx = cx + 8 * u * facing;
  const ex = 13 * u, ey = cy, my = cy + 20 * u;
  const wide = expr === "surprised" || expr === "hopeful";
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    if (wide) {
      // wide round eye: white ellipse + dark pupil, NO glint dot.
      p.ell(x, ey, 11 * u, 11 * u, "#FFFFFF", 2.6 * u);
      p.dot(x - side * 1.5 * u, ey + 1.5 * u, 3 * u, INK);
    } else if (expr === "laugh") {
      p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, 3.8 * u);
    } else if (expr === "half" || expr === "bored" || expr === "scheming") {
      // half-closed slit: short horizontal eye line, lid heavy.
      p.ell(x, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
      p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], 3.8 * u);
    } else {
      // default lid eye: half-ellipse plus lid stroke.
      p.ell(x, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
      p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], 3.8 * u);
    }
    if (lashes) {
      p.line([[x + side * 16 * u, ey - 3 * u], [x + side * 22 * u, ey - 8 * u]], INK, 5);
    }
    // brows: [inner, outer] offsets in u, per side; thin tapered lines.
    let dI = 0, dO = -1;
    if (expr === "raised") { dI = -3; dO = -2; }
    else if (expr === "stern" || expr === "grumpy" || expr === "shout") { dI = 4; dO = -2; }
    else if (expr === "sad") { dI = -4; dO = 2; }
    else if (expr === "surprised") { dI = -6; dO = -5; }
    else if (expr === "grin" || expr === "biggrin" || expr === "laugh") { dI = -3; dO = -3; }
    else if (expr === "sheepish") { dI = side < 0 ? -7 : 2; dO = 0; }
    else if (expr === "sweet") { dI = -4; dO = -3; }
    else if (expr === "scheming") { dI = side < 0 ? -1 : 0; dO = side < 0 ? -4 : 0; }
    else if (expr === "hopeful") { dI = -5; dO = -4; }
    else if (expr === "bored") { dI = 2; dO = 0; }
    const by = ey - 20 * u;
    if (wide) p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  // mouths (offsets in px from the eye line, like the old face()).
  if (expr === "smile" || expr === "hopeful" || expr === "amused") p.arc(mx, my - 13, expr === "amused" ? 24 : 22, 12, 10, 170, 5);
  else if (expr === "grin") p.arc(mx, my - 15, 34, 20, 10, 170, 6);
  else if (expr === "biggrin") {
    p.arc(mx, my - 17, 46, 30, 10, 170, 6);
    p.ell(mx, my - 3, 24, 16, MOUTH_DARK, 6);
  }
  else if (expr === "shout") p.ell(mx, my - 5, 20, 26, MOUTH_DARK, 8);
  else if (expr === "surprised") p.ell(mx, my - 5, 18, 24, MOUTH_DARK, 8);
  else if (expr === "sad") p.arc(mx, my + 9, 22, 12, 190, 350, 8);
  else if (expr === "half") p.arc(mx, my - 11, 20, 10, 10, 170, 5);
  else if (expr === "sheepish") p.arc(mx + 8, my - 11, 26, 13, 20, 160, 5);
  else if (expr === "sweet") p.arc(mx, my - 13, 20, 11, 10, 170, 5);
  else if (expr === "scheming") {
    // asymmetric sly grin: arc shifted to one side with a flicked-up corner.
    p.arc(mx + 16, my - 13, 20, 11, 25, 155, 5);
    p.line([[mx + 34, my - 19], [mx + 42, my - 27]], INK, 5);
  }
  else if (expr === "raised" || expr === "listen") p.ell(mx, my - 7, 12, 9, MOUTH_DARK, 6);
  else if (expr === "laugh") {
    p.ell(mx, my - 3, 26, 30, MOUTH_DARK, 8);
    p.ell(mx, my + 11, 13, 9, "#B85A5A", 0);
  }
  else if (expr === "grumpy") p.arc(mx, my + 9, 20, 11, 200, 340, 7);
  else p.line([[mx - 18, my - 11], [mx + 18, my - 11]], INK, 8);
};

/** open palm, rebuilt so it reads as a palm (batch 1c root cause: the
 *  old palm drew its finger lines with Pen.line, whose ink rim is 21
 *  units wider than the finger itself, so four fingers merged into one
 *  dark fist blob). Fingers are now an ink stroke 11 wide UNDER a skin
 *  stroke 8 wide (p.stroke, no rim), fanning out from the palm ellipse.
 *  angle deg is the direction the fingers point: 0 = up, 90 = right,
 *  180 = down, -90 = left. */
const palm = (p: Pen, x: number, y: number, angle = 0, skin: string = SKIN_TAN) => {
  const a = rad(angle);
  const fx = Math.sin(a), fy = -Math.cos(a);
  const px = Math.cos(a), py = Math.sin(a);
  p.ell(x, y, 20, 24, skin, 6, 0, 360, angle);
  const lens = [30, 34, 32, 26];
  const offs = [-15, -5, 5, 15];
  for (let i = 0; i < 4; i++) {
    const bx = x + fx * 16 + px * offs[i];
    const by = y + fy * 16 + py * offs[i];
    const tip: P2 = [bx + fx * lens[i], by + fy * lens[i]];
    p.stroke([[bx, by], tip], 11, INK);
    p.stroke([[bx, by], tip], 8, skin);
  }
  const tx = x + px * 20, ty = y + py * 20;
  const tTip: P2 = [tx + px * 22 - fx * 10, ty + py * 22 - fy * 10];
  p.stroke([[tx, ty], tTip], 11, INK);
  p.stroke([[tx, ty], tTip], 8, skin);
};

/** a gripping hand: a round mitten hand with an ink outline, used where
 *  the hand holds a rod, a bucket handle or a phone edge (not a palm). */
const grip = (p: Pen, x: number, y: number, skin: string) => {
  p.ell(x, y, 15, 15, skin, 5);
};

/** round bean head (toon.ts headBlob: a 118, H/W 0.94, pointed crown
 *  1.75, fuller jaw 2.3, chin taper -0.12, side bulge to the facing
 *  side). Head centre (300 + leanX, 215 + yOff), so the head is wider
 *  than tall and short, NOT the old upright egg oval (rx 105 ry 125).
 *  tilt rotates the whole head about the neck (300 + leanX, 330) so a
 *  tilt READS; dip slides the face features down (bowed, nod) or up
 *  (chin up). */
const head = (p: Pen, cfg: RoleCfg, expr: Expr, tilt = 0, leanX = 0, dip = 0, yOff = 0, facing = 0) => {
  const cx = 300 + leanX, cy = 215 + yOff;
  const prev = p.rot;
  if (tilt) p.rot = [rad(tilt), cx, 330 + yOff];
  if (cfg.hair === "long") {
    // long hair behind the head, down past the shoulders, narrow
    // enough that the pink kebaya shows (batch 1b fix, kept).
    p.poly([[cx - 108, cy - 50], [cx - 112, cy + 170], [cx - 88, cy + 205], [cx + 88, cy + 205], [cx + 112, cy + 170], [cx + 108, cy - 50]], HAIR_DARK, 10);
  }
  const hp = blobPts(cx, cy, headBlob(cfg.seed, 118, facing));
  p.shadedFill(hp, cfg.skin, mul(cfg.skin, [0.96, 0.86, 0.84]), LIGHT, 118);
  p.inkRing(hp, 12, THICK);
  if (cfg.hair === "short") {
    // short dark hair: a cap on top of the round head.
    p.ell(cx, cy - 72, 104, 58, HAIR_SHORT, 8, 180, 360);
  } else if (cfg.hair === "cap") {
    // brown cap with a small brim, grey-streaked hair at the sides.
    p.ell(cx, cy - 86, 104, 44, CAP_BROWN, 10);
    p.ell(cx, cy - 98, 58, 26, CAP_BROWN, 8);
    p.line([[cx - 104, cy - 54], [cx - 96, cy - 14]], "#8A8A8A", 6);
    p.line([[cx + 104, cy - 54], [cx + 96, cy - 14]], "#8A8A8A", 6);
  }
  face(p, cx, cy + dip, expr, cfg.hair === "long", facing);
  if (cfg.hair === "long") {
    // two front strands framing the round bean face.
    p.line([[cx - 100, cy - 40], [cx - 108, cy + 185]], HAIR_DARK, 10);
    p.line([[cx + 100, cy - 40], [cx + 108, cy + 185]], HAIR_DARK, 10);
    // small gold earrings at the sides of the face.
    p.dot(cx - 114, cy + 18, 5, GOLD);
    p.dot(cx + 114, cy + 18, 5, GOLD);
  }
  p.rot = prev;
};

/** volumed bean torso (toon.ts bodyFront geometry): a superellipse bean
 *  blob, a 95, b 140, nTop 2.2, nBot 2.6, egg 0.12, centred at
 *  (300 + lean/2, 486 + yOff), so shoulders sit at y about 346 and the
 *  waist at y about 626, with rounded shoulders and a slight waist
 *  taper. gradFill + inkRing give it volume; the shirt is a shaped
 *  garment, NOT a flat rectangular board. lean shifts the shoulder
 *  line sideways (hips stay), so the body reads a weight shift.
 *  Returns the shoulder points. */
const torso = (p: Pen, cfg: RoleCfg, lean = 0, yOff = 0, shoulderUp = 0): { l: P2; r: P2 } => {
  const tcx = 300 + lean * 0.5, tcy = 486 + yOff;
  const tp = blobPts(tcx, tcy, { a: 95, b: 140, nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04, rot: 0, noise: 0.006, seed: cfg.seed + 7 });
  p.gradFill(tp, cfg.shirt, mul(cfg.shirt, [0.64, 0.66, 0.74]), LIGHT);
  p.clip(tp, () => {
    if (cfg.check) {
      // checkered shirt: a grid clipped to the torso bean.
      for (let x = 210; x <= 400; x += 34) p.line([[x, tcy - 140], [x, tcy + 140]], "#5A4630", 4);
      for (let y = tcy - 140; y <= tcy + 140; y += 34) p.line([[210, y], [400, y]], "#5A4630", 4);
    }
    if (cfg.kebaya) {
      // kebaya: a centre placket line down the shaped garment.
      p.line([[tcx, tcy - 130], [tcx, tcy + 130]], "#8A3A52", 6);
    }
    // shirt collar: a small V at the top centre of the garment.
    p.line([[tcx - 16, tcy - 134], [tcx, tcy - 118], [tcx + 16, tcy - 134]], mix(cfg.shirt, INK, 0.45), 5);
  });
  p.inkRing(tp, 12, THICK);
  const sy = 372 + yOff - shoulderUp;
  return { l: [tcx - 82, sy], r: [tcx + 82, sy] };
};

/** the "KDM" chest text on Ujangkeju's shirt, drawn from code. */
const kdmText = (p: Pen, lean = 0, yOff = 0) => {
  const g = p.g;
  g.save();
  g.font = "bold 46px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = SHIRT_KDM_DARK;
  g.fillText("KDM", 300 + lean * 0.6, 470 + yOff);
  g.restore();
};

/** a foot: a shaped sandal, not a dark ellipse (old cast footStroke). */
const foot = (p: Pen, x: number, y: number, dir: number) => {
  p.line([[x - dir * 8, y], [x + dir * 26, y - 4]], "#20242A", 22);
  p.line([[x + dir * 4, y - 8], [x + dir * 14, y - 16]], "#20242A", 6);
};

/** thick legs with visible knees (toon.ts bodyFront: stroke width 20u
 *  legs, 13u feet, colour mix(pants, INK, 0.35)). step 0..1: 0 = feet
 *  together, 1 = full stride. fwd 1 = frozen mid-step: the trailing
 *  foot lifts slightly, the front foot plants further out. lean shifts
 *  the knees with the weight. Legs run through a knee point on a
 *  curve, so the knee bend reads. */
const legs = (p: Pen, cfg: RoleCfg, step: number, lean = 0, fwd = 0) => {
  const hip: P2 = [300, 620];
  const s = step * 55;
  const lFoot: P2 = [300 - 42 - s, 975 - (fwd ? 28 : 0)];
  const rFoot: P2 = [300 + 42 + s + (fwd ? 22 : 0), 975];
  const lKnee: P2 = [lerp(hip[0], lFoot[0], 0.5) + lean, 800];
  const rKnee: P2 = [lerp(hip[0], rFoot[0], 0.5) + lean, 800];
  const col = mix(cfg.pants, INK, 0.35);
  p.line(curve(hip, lKnee, lFoot), col, 36);
  p.line(curve(hip, rKnee, rFoot), col, 36);
  foot(p, lFoot[0], lFoot[1] - 6, -1);
  foot(p, rFoot[0], rFoot[1] - 6, 1);
};

/** seated legs, rebuilt from scratch in fix round 2 (the old version
 *  kept the figure at full standing height). Head centre sits 220 px
 *  lower than standing (y 435 vs 215); hips at y 870 with a visible
 *  seat under them; sharp knee angle: thigh near horizontal, knee at
 *  or above the hip line, shin down to feet at y 965. Fishing: knees
 *  up high, feet close under the knees. Porch (stretched, fix round 3):
 *  knees LOWER (y 920, not 902) and feet CLOSER together (x 210/390,
 *  not 152/448), so the legs no longer read as a wide frog-like V. */
const legsSeated = (p: Pen, cfg: RoleCfg, stretched = false) => {
  const hip: P2 = [300, 870];
  const col = mix(cfg.pants, INK, 0.35);
  // visible seat under the hips (bank / porch step), drawn first.
  p.poly([[176, 866], [424, 866], [424, 902], [176, 902]], "#6E4A2A", 6);
  if (stretched) {
    p.line(curve(hip, [230, 920], [210, 965]), col, 36);
    p.line(curve(hip, [370, 920], [390, 965]), col, 36);
    foot(p, 210, 959, -1);
    foot(p, 390, 959, 1);
  } else {
    p.line(curve(hip, [188, 858], [172, 965]), col, 36);
    p.line(curve(hip, [412, 858], [428, 965]), col, 36);
    foot(p, 172, 959, -1);
    foot(p, 428, 959, 1);
  }
};

/** kneeling legs, rebuilt in fix round 2: one knee clearly DOWN on the
 *  ground (knee y about 955) with the foot trailing behind, one knee
 *  UP (knee y about 780) with the foot planted at y 975. */
const legsKneel = (p: Pen, cfg: RoleCfg) => {
  const hip: P2 = [300, 620];
  const col = mix(cfg.pants, INK, 0.35);
  p.line(curve(hip, [232, 952], [178, 968]), col, 36);
  p.line(curve(hip, [392, 780], [420, 975]), col, 36);
  foot(p, 178, 962, -1);
  foot(p, 420, 969, 1);
};

/** weight-shift legs (S14 wiseUp): one knee visibly bent, hips shifted
 *  toward the bent leg, so the stance reads a weight shift, not an
 *  A-pose. Left leg straight and planted, right knee bent forward. */
const legsWeightShift = (p: Pen, cfg: RoleCfg, lean = 0) => {
  const hip: P2 = [300 + lean * 0.5, 620];
  const col = mix(cfg.pants, INK, 0.35);
  p.line(curve(hip, [262 + lean, 800], [238, 975]), col, 36);
  p.line(curve(hip, [372 + lean, 752], [408, 975]), col, 36);
  foot(p, 238, 969, -1);
  foot(p, 408, 969, 1);
};

/** one thick arm from a shoulder point to a hand point (toon.ts
 *  bodyFront: stroke width 15u arms, colour mix(jacket, INK, 0.35),
 *  so the arm has volume, not a thin stick line). hand = true draws a
 *  round mitten hand at the end; pass false when the arm continues
 *  through an elbow to a palm (the elbow must NOT get a hand dot). */
const arm = (p: Pen, from: P2, to: P2, skin: string, sleeve: string, hand = true) => {
  const mid: P2 = [lerp(from[0], to[0], 0.55), lerp(from[1], to[1], 0.55)];
  p.line(curve(from, mid, to), mix(sleeve, INK, 0.35), 30);
  if (hand) grip(p, to[0], to[1], skin);
};

/** a bent arm: sleeve from the shoulder to the elbow, skin forearm
 *  from the elbow to the hand, then an open palm at the hand point.
 *  The forearm line ENDS at the palm centre, so the hand never
 *  detaches from its arm (batch 1c S20 defect). */
const armPalm = (p: Pen, from: P2, elbow: P2, handPt: P2, angle: number, skin: string, sleeve: string) => {
  arm(p, from, elbow, skin, sleeve, false);
  p.line([elbow, handPt], skin, 20);
  palm(p, handPt[0], handPt[1], angle, skin);
};

/** a phone in the hand: dark rounded rectangle with a light screen. */
const phone = (p: Pen, x: number, y: number, w = 54, h = 96) => {
  p.poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#20242A", 8);
  p.poly([[x - w / 2 + 6, y - h / 2 + 6], [x + w / 2 - 6, y - h / 2 + 6], [x + w / 2 - 6, y + h / 2 - 6], [x - w / 2 + 6, y + h / 2 - 6]], "#2E4A3A", 4);
};

/** text that follows the current Pen.rot (the phone is tilted 10 deg in
 *  the pointPhone pose); falls back to plain fillText when unrotated. */
const rotText = (p: Pen, text: string, x: number, y: number, font: string, fill: string) => {
  const g = p.g;
  g.save();
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = fill;
  if (p.rot) {
    const [tx, ty] = p.P(x, y);
    g.translate(tx, ty);
    g.rotate(p.rot[0]);
    g.fillText(text, 0, 0);
  } else {
    g.fillText(text, x, y);
  }
  g.restore();
};

/** the warung photo on the S34 phone screen, drawn from code (same
 *  palette and elements as the S30 warungPhotoTex in world.ts, recomposed
 *  for the 58 x 112 phone screen: two-line gold WARUNG/KOPI title, lamps,
 *  shelves with cups, glass counter). Drawn here, not imported from
 *  world.ts, because world -> cast -> people -> world would be an import
 *  cycle. Screen rect is (x - 29, y - 56, 58, 112); drawn with Pen
 *  primitives so it follows p.rot with the phone. */
const warungThumb = (p: Pen, x: number, y: number) => {
  // dark wood background over the phone's green screen.
  p.poly([[x - 29, y - 56], [x + 29, y - 56], [x + 29, y + 56], [x - 29, y + 56]], "#2E1F16", 0);
  rotText(p, "WARUNG", x, y - 40, "800 12px Poppins, sans-serif", "#FFD878");
  rotText(p, "KOPI", x, y - 24, "800 12px Poppins, sans-serif", "#FFD878");
  // gold pendant lamps below the title.
  for (const dx of [-18, 0, 18]) {
    p.ell(x + dx, y - 8, 4, 4, "#FFD878", 0);
  }
  // shelves with coloured cups.
  p.stroke([[x - 24, y + 6], [x + 24, y + 6]], 3, "#5A4228");
  p.stroke([[x - 24, y + 20], [x + 24, y + 20]], 3, "#5A4228");
  const cupCols = ["#C96A3A", "#4E7A3A", "#3A6A9A", "#C9A227"];
  for (let i = 0; i < 4; i++) {
    p.poly([[x - 22 + i * 12, y - 2], [x - 12 + i * 12, y - 2], [x - 12 + i * 12, y + 6], [x - 22 + i * 12, y + 6]], cupCols[i], 0);
    p.poly([[x - 22 + i * 12, y + 12], [x - 12 + i * 12, y + 12], [x - 12 + i * 12, y + 20], [x - 22 + i * 12, y + 20]], cupCols[(i + 1) % 4], 0);
  }
  // glass counter with cups.
  p.poly([[x - 24, y + 30], [x + 24, y + 30], [x + 24, y + 50], [x - 24, y + 50]], "#9AB8C8", 0);
  p.poly([[x - 18, y + 34], [x - 8, y + 34], [x - 8, y + 48], [x - 18, y + 48]], "#C96A3A", 0);
  p.poly([[x + 8, y + 36], [x + 16, y + 36], [x + 16, y + 48], [x + 8, y + 48]], "#4E7A3A", 0);
};

/** phone held to an ear: the phone OVERLAPS the ear (head edge x about
 *  418 at y 230 for the round bean head, phone centre x 412 right /
 *  188 left), the hand sits at the phone's bottom edge so it reads as
 *  actually holding it. */
const phoneAtEar = (p: Pen, side: "left" | "right", sh: { l: P2; r: P2 }, skin: string, sleeve: string, lean = 0) => {
  const x = side === "right" ? 412 + lean : 188 + lean;
  phone(p, x, 230);
  const hand: P2 = side === "right" ? [428 + lean, 292] : [172 + lean, 292];
  arm(p, side === "right" ? sh.r : sh.l, hand, skin, sleeve);
};

/** a red bucket hanging from the hand at (x, y): the handle arc rises
 *  above the rim and the hand grips its top. */
const bucket = (p: Pen, x: number, y: number) => {
  p.arc(x, y, 30, 28, 180, 360, 7, "#5A4630");
  p.poly([[x - 34, y], [x + 34, y], [x + 26, y + 56], [x - 26, y + 56]], "#C0392B", 8);
  p.line([[x - 32, y + 12], [x + 32, y + 12]], "#96281B", 4);
};

/** a woven basket hanging from the hand at (x, y), with green leaves. */
const basket = (p: Pen, x: number, y: number) => {
  p.arc(x, y, 34, 30, 180, 360, 7, "#5A4630");
  p.poly([[x - 20, y - 8], [x - 8, y - 36], [x + 2, y - 10]], "#3A7A3A", 4);
  p.poly([[x + 6, y - 10], [x + 18, y - 38], [x + 28, y - 8]], "#4A8A3A", 4);
  p.poly([[x - 42, y], [x + 42, y], [x + 32, y + 54], [x - 32, y + 54]], "#8A5A2A", 8);
  p.line([[x - 38, y + 18], [x + 38, y + 18]], "#6E4520", 4);
  p.line([[x - 35, y + 36], [x + 35, y + 36]], "#6E4520", 4);
};

/** a fishing rod in the hands, angled up to the right, with a line.
 *  The rod line runs from (x-60, y+60) to (x+120, y-160); grip points
 *  on it are (x+10, y-30) and (x+70, y-100) for the fish pose. */
const rod = (p: Pen, x: number, y: number) => {
  p.line([[x - 60, y + 60], [x + 120, y - 160]], "#5A4630", 10);
  p.line([[x + 120, y - 160], [x + 150, y + 40]], INK, 3);
};

/** fishing rod carried over the shoulder: drawn BEFORE the torso so the
 *  middle hides behind the body and only the ends show. */
const rodShoulder = (p: Pen) => {
  p.line([[150, 520], [520, 250]], "#5A4630", 10);
};

// New poses added in fix round 1b (2026-12-08). Worker B adds these names
// to the CharPose union in story.ts; drawPerson already accepts them here
// so the two files meet on this contract. All are static mid-action
// freezes, so no cast.ts phase support is needed.
export type NewPose = "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme" | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused" | "phoneHip" | "phoneListen";

/** per-pose acting: lean px (torso top + head shift, hips stay), tilt deg
 *  (head rotation about the neck), dip px (face slide: + bowed down,
 *  - chin up), expr, step (fixed stride: 1 = frozen mid-step) and fwd
 *  (trailing foot lifted), facing (headBlob side bulge + face slide:
 *  1 = 3/4 turn to screen right). Fix round 3 minimums |lean| >= 28 px
 *  and |tilt| >= 12 deg, key poses 30-40 px / 14-18 deg, because the
 *  round 2 values (18 px / 8 deg) did not read in the renders.
 *  Explicit per-shot exceptions, kept: wiseUp head level (tilt 0) and
 *  nod tilt +8 with dip +32 (the nod IS the tilt). */
type PoseCfg = { lean: number; tilt: number; dip?: number; expr: Expr; step?: number; fwd?: number; shoulderUp?: number; facing?: number };
const POSE: Record<CharPose | NewPose, PoseCfg> = {
  ngambek: { lean: -30, tilt: -12, expr: "grumpy" },
  phone: { lean: 28, tilt: 12, expr: "calm" },
  phoneHip: { lean: -40, tilt: -16, expr: "stern" },
  phoneListen: { lean: -30, tilt: 14, expr: "listen" },
  shout: { lean: 30, tilt: -12, dip: 8, expr: "shout" },
  walk: { lean: 30, tilt: 12, expr: "calm" },
  proud: { lean: -28, tilt: -12, expr: "grin" },
  fish: { lean: 30, tilt: 12, expr: "bored" },
  tap: { lean: 28, tilt: -12, dip: 14, expr: "calm" },
  peek: { lean: 36, tilt: 14, expr: "raised" },
  wise: { lean: -32, tilt: -14, expr: "smile" },
  hangup: { lean: -30, tilt: 14, dip: 18, expr: "bored", shoulderUp: -14 },
  trudge: { lean: 28, tilt: -12, dip: 12, expr: "sad" },
  stand: { lean: -28, tilt: -14, expr: "smile" },
  smile: { lean: -28, tilt: 14, expr: "smile" },
  kneel: { lean: 30, tilt: -14, expr: "hopeful" },
  wedding: { lean: 30, tilt: 14, expr: "biggrin" },
  pockets: { lean: -30, tilt: -14, dip: 6, expr: "sheepish", shoulderUp: 24 },
  foto: { lean: 28, tilt: -14, expr: "calm" },
  porch: { lean: -30, tilt: 16, expr: "smile" },
  point: { lean: 30, tilt: -14, expr: "biggrin" },
  ask: { lean: 28, tilt: -12, expr: "hopeful" },
  wiseUp: { lean: 36, tilt: 0, expr: "smile" },
  nod: { lean: -28, tilt: 8, dip: 32, expr: "half" },
  dismiss: { lean: -32, tilt: 14, expr: "calm", facing: 1 },
  startle: { lean: -38, tilt: -16, expr: "surprised", step: 1, fwd: 1 },
  hope: { lean: 28, tilt: -12, dip: -22, expr: "hopeful", step: 1, fwd: 1, shoulderUp: 22 },
  cheer: { lean: 30, tilt: 16, expr: "biggrin" },
  sweet: { lean: 28, tilt: -14, expr: "sweet" },
  scheme: { lean: 30, tilt: 14, dip: 12, expr: "scheming" },
  pointPhone: { lean: 30, tilt: -16, expr: "biggrin" },
  laugh: { lean: -28, tilt: -16, dip: -16, expr: "laugh" },
  tilt: { lean: -30, tilt: -18, expr: "sweet" },
  basket: { lean: -30, tilt: -16, expr: "smile" },
  carry: { lean: 30, tilt: 12, expr: "smile", step: 1, fwd: 1 },
  show: { lean: 28, tilt: -12, expr: "smile" },
  amused: { lean: -28, tilt: -14, expr: "amused" },
};

/** one person: role + pose + phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs) and the wise-hand raise. */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose | NewPose, phase = 0) => {
  const cfg = ROLES[role];
  const pc = POSE[pose];
  // lean toward the partner for the joined-hands poses; the janda tilts
  // her head in EVERY pose. Basket/tilt: the janda leans TOWARD
  // Ujangkeju (she is on the right, so toward him is negative lean).
  // Porch: both lean BACK on their hands (away from each other in the
  // torso) while their heads tilt toward each other.
  let lean = pc.lean, tilt = pc.tilt;
  if (pose === "wedding" || pose === "cheer") {
    lean = role === "janda" ? -Math.abs(pc.lean) : Math.abs(pc.lean);
    tilt = role === "janda" ? -Math.abs(pc.tilt) : Math.abs(pc.tilt);
  } else if (pose === "basket" || pose === "tilt") {
    if (role === "janda") { lean = -Math.abs(pc.lean); tilt = -Math.abs(pc.tilt); }
  } else if (pose === "porch") {
    lean = role === "janda" ? Math.abs(pc.lean) : -Math.abs(pc.lean);
    tilt = role === "janda" ? -Math.abs(pc.tilt) : Math.abs(pc.tilt);
  }
  if (role === "janda" && tilt === 0) tilt = -6;
  const step = pc.step ?? (pose === "walk" || pose === "trudge" ? Math.round(phase * 4) % 2 : 0);
  const seated = pose === "fish" || pose === "porch";
  // Seated figures: head centre 220 px lower than standing (y 435 vs
  // 215). Thread yOff through torso, head, KDM text and the seated arms.
  const yOff = seated ? 220 : 0;
  // legs first (behind the torso), then back props, torso, head, arms.
  if (pose === "kneel") legsKneel(p, cfg);
  else if (pose === "wiseUp") legsWeightShift(p, cfg, lean);
  else if (seated) legsSeated(p, cfg, pose === "porch");
  else legs(p, cfg, step, lean, pc.fwd ?? 0);
  if (pose === "carry") rodShoulder(p);
  const sh = torso(p, cfg, lean, yOff, pc.shoulderUp ?? 0);
  if (role === "ujangkeju") kdmText(p, lean, yOff);
  head(p, cfg, pc.expr, tilt, lean, pc.dip ?? 0, yOff, pc.facing ?? 0);
  const skin = cfg.skin, sleeve = cfg.shirt;
  switch (pose) {
    case "ngambek": {
      // arms crossed LOW over the chest (y 520-560), so the KDM text
      // at y 470 stays visible above them; body leaned, head tilted.
      arm(p, sh.l, [360 + lean, 520], skin, sleeve);
      arm(p, sh.r, [240 + lean, 550], skin, sleeve);
      break;
    }
    case "phone": {
      // phone OVERLAPPING the right ear, left hand on the hip (bent
      // elbow out, not a straight hanging arm).
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [168 + lean, 470], skin, sleeve, false);
      p.line([[168 + lean, 470], [232 + lean, 592]], skin, 20);
      grip(p, 232 + lean, 592, skin);
      break;
    }
    case "phoneHip": {
      // S03: phone at the RIGHT ear, LEFT hand on the hip with a bent
      // elbow, stern brows hard down, lean left. Reads different from
      // S12 (left ear, lean back, hand on chest).
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [168 + lean, 470], skin, sleeve, false);
      p.line([[168 + lean, 470], [232 + lean, 592]], skin, 20);
      grip(p, 232 + lean, 592, skin);
      break;
    }
    case "phoneListen": {
      // S12: phone at the LEFT ear, RIGHT hand FLAT open palm on the
      // chest (forearm ends AT the palm centre, so it reads as a palm,
      // not a fist), leaning BACK away from the phone, head tilted,
      // eyes lidded, small mouth. Palm at (370, 440): clear of the
      // KDM text (which ends near x 324 at this lean), fixing the
      // batch 1c defect where the chest hand covered the M of KDM.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      armPalm(p, sh.r, [375 + lean, 380], [370 + lean, 440], 0, skin, sleeve);
      break;
    }
    case "shout": {
      // phone at the left ear, right finger jabbing up on the stressed word.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      const elbow: P2 = [430 + lean, 280];
      const hand: P2 = [462 + lean, 190];
      arm(p, sh.r, elbow, skin, sleeve, false);
      p.line([elbow, hand], skin, 20);
      grip(p, hand[0], hand[1], skin);
      p.line([[hand[0], hand[1]], [hand[0], hand[1] - 34]], skin, 10);
      break;
    }
    case "proud": {
      // both thumbs hooked in the shirt, chest out, big grin.
      arm(p, sh.l, [250 + lean, 460], skin, sleeve);
      arm(p, sh.r, [350 + lean, 460], skin, sleeve);
      break;
    }
    case "fish": {
      // Sitting on the bank, head 220 px lower than standing, leaning
      // FORWARD toward the rod, BOTH hands ON the rod: the rod line
      // runs (270, 840) to (450, 620) and the two grips sit ON it at
      // (340, 754) and (400, 681), so the rod passes through the
      // grips, never across the torso untouched. Flat BORED stare.
      rod(p, 330, 560 + yOff);
      arm(p, sh.l, [280 + lean, 660], skin, sleeve, false);
      p.line([[280 + lean, 660], [340, 754]], skin, 20);
      grip(p, 340, 754, skin);
      arm(p, sh.r, [380 + lean, 640], skin, sleeve, false);
      p.line([[380 + lean, 640], [400, 681]], skin, 20);
      grip(p, 400, 681, skin);
      break;
    }
    case "tap": {
      // head down, both hands holding the phone at chest height.
      phone(p, 300 + lean, 520);
      arm(p, sh.l, [250 + lean, 520], skin, sleeve);
      arm(p, sh.r, [350 + lean, 520], skin, sleeve);
      break;
    }
    case "peek": {
      // leaning in toward the phone, right hand shading the eyes at brow
      // height, OPEN palm out (forearm ends at the palm centre). NOT a
      // wave: the hand sits at the brow, not up beside the head.
      armPalm(p, sh.r, [440 + lean, 260], [462 + lean, 205], 0, skin, sleeve);
      arm(p, sh.l, [196 + lean, 520], skin, sleeve);
      break;
    }
    case "wise": {
      // right hand rises palm-out with the wise voice (phase 0 = down,
      // 1 = up); phone stays in the LEFT hand at the left ear, he is
      // still on the call.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      const elbow: P2 = [lerp(404 + lean, 430 + lean, phase), lerp(540, 300, phase)];
      const hand: P2 = [lerp(404 + lean, 462 + lean, phase), lerp(540, 210, phase)];
      arm(p, sh.r, elbow, skin, sleeve, false);
      p.line([elbow, hand], skin, 20);
      palm(p, hand[0], hand[1], 0, skin);
      break;
    }
    case "wiseUp": {
      // S14 "Sabar, Nak": right hand raised HIGH palm-out STATIC (no
      // phase), phone in the LEFT hand at the left ear, torso leaning
      // FORWARD +36 with a visibly bent front knee (legsWeightShift),
      // head level.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [430 + lean, 300], skin, sleeve, false);
      p.line([[430 + lean, 300], [462 + lean, 210]], skin, 20);
      palm(p, 462 + lean, 188, 0, skin);
      break;
    }
    case "nod": {
      // S15 "Kamu harus kuat": hand LOWER than S14 (mid chest height,
      // not raised high), head bowed deep (dip +32, chin tucked),
      // eyes half closed, small wise smile, phone at the ear.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [430 + lean, 340], skin, sleeve, false);
      p.line([[430 + lean, 340], [452 + lean, 380]], skin, 20);
      palm(p, 452 + lean, 380, 0, skin);
      break;
    }
    case "dismiss": {
      // S16 "Bapak lagi sibuk", REBUILT from scratch: NO mirror (the
      // KDM text must never mirror). 3/4 profile facing the rod
      // (facing 1: headBlob side bulge + face slid to screen right),
      // right arm swung OUT sideways in a clear dismissive wave with
      // an OPEN palm (fingers point right, palm at (540, 330)), head
      // tilted AWAY from the phone, mouth a flat busy line (calm
      // expr, NOT surprised). Phone lowering in the left hand.
      phone(p, 170 + lean, 440);
      arm(p, sh.l, [180 + lean, 460], skin, sleeve);
      armPalm(p, sh.r, [450 + lean, 380], [540 + lean, 330], 90, skin, sleeve);
      break;
    }
    case "hangup": {
      // S17: phone lowered BEHIND the thigh, face bored (flat mouth,
      // lowered brows, half-lidded eyes), SLOUCHED shoulders
      // (shoulderUp -14 in the pose table), head tilted down to one
      // side. Reads different from S16 (no open mouth, no wave).
      phone(p, 430 + lean, 650);
      arm(p, sh.r, [410 + lean, 640], skin, sleeve);
      arm(p, sh.l, [196 + lean, 540], skin, sleeve);
      break;
    }
    case "foto": {
      // S29: phone aimed UP at the house (rotated -35 deg, top toward
      // the house, centre y 330), one hand supporting it from below
      // at (272, 428), the other hand on its side; face focused on
      // taking the photo (calm, lidded eyes), NOT startled. The phone
      // top (y about 278) stays below the mouth.
      const prev = p.rot;
      p.rot = [rad(-35), 300 + lean, 330];
      phone(p, 300 + lean, 330, 60, 104);
      p.rot = prev;
      arm(p, sh.l, [272 + lean, 428], skin, sleeve);
      arm(p, sh.r, [348 + lean, 400], skin, sleeve);
      break;
    }
    case "pockets": {
      // hands TUCKED, pocket linings BIG and white (large visible
      // triangles at the waist), shrug = shoulders UP 24 px
      // (shoulderUp in the pose table), head tilted, sheepish grin
      // with one brow raised.
      p.line([sh.l, [198 + lean, 480], [250 + lean, 600]], sleeve, 30);
      grip(p, 250 + lean, 600, skin);
      p.line([sh.r, [402 + lean, 480], [350 + lean, 600]], sleeve, 30);
      grip(p, 350 + lean, 600, skin);
      p.poly([[208 + lean, 588], [262 + lean, 588], [235 + lean, 648]], "#FFFFFF", 6);
      p.poly([[338 + lean, 588], [392 + lean, 588], [365 + lean, 648]], "#FFFFFF", 6);
      break;
    }
    case "kneel": {
      // one knee down (legsKneel), right hand out toward the janda,
      // OPEN palm (forearm ends at the palm centre).
      armPalm(p, sh.r, [430 + lean, 400], [484 + lean, 424], 90, skin, sleeve);
      arm(p, sh.l, [200 + lean, 520], skin, sleeve);
      break;
    }
    case "wedding": {
      // Joined hands at SHOULDER height (design y 320, above the
      // shoulder line): the two hands MEET at one world point (world
      // x about 0.8): Ujangkeju right hand design (488, 320), janda
      // left hand design (112, 320), drawn as overlapping open palms.
      // Forearms end AT the palm centres. Lean toward each other
      // amplified to +/-30, heads tilted inward +/-14, wide grins.
      if (role === "janda") {
        armPalm(p, sh.l, [150, 250], [112, 320], 0, skin, sleeve);
        arm(p, sh.r, [404, 540], skin, sleeve);
      } else {
        armPalm(p, sh.r, [450, 250], [488, 320], 0, skin, sleeve);
        arm(p, sh.l, [196, 540], skin, sleeve);
      }
      break;
    }
    case "cheer": {
      // S28: joined hands raised HIGH above the heads and actually
      // TOUCHING at one world point (world x about 0.81): Ujangkeju
      // right hand design (488, 120), janda left hand design (112, 120),
      // drawn as overlapping open palms. Higher than wedding (y 320),
      // bigger smiles (biggrin), lean in, heads tilted together.
      if (role === "janda") {
        armPalm(p, sh.l, [150, 180], [112, 120], 0, skin, sleeve);
        arm(p, sh.r, [432, 210], skin, sleeve);
      } else {
        armPalm(p, sh.r, [450, 180], [488, 120], 0, skin, sleeve);
        arm(p, sh.l, [168, 210], skin, sleeve);
      }
      break;
    }
    case "porch": {
      // Sitting relaxed on the porch steps, head 220 px lower than
      // standing, leaning BACK on the hands EXTENDED to the steps
      // (hands at (140, 920) and (460, 920), out wide of the hips, so
      // the arms read as propping the lean, not hanging straight
      // down), legs stretched forward with knees lower and feet
      // closer together, heads tilted toward each other, warm
      // relaxed smiles.
      arm(p, sh.l, [140 + lean, 920], skin, sleeve);
      arm(p, sh.r, [460 + lean, 920], skin, sleeve);
      break;
    }
    case "point": {
      // right arm out pointing (at the phone, then at the house in S34).
      arm(p, sh.r, [480 + lean, 430], skin, sleeve, false);
      p.line([[480 + lean, 430], [520 + lean, 430]], skin, 14);
      grip(p, 520 + lean, 430, skin);
      p.line([[520 + lean, 430], [548 + lean, 430]], skin, 10);
      arm(p, sh.l, [196 + lean, 540], skin, sleeve);
      break;
    }
    case "ask": {
      // right arm out to the side, OPEN palm up, inviting.
      armPalm(p, sh.r, [450 + lean, 400], [492 + lean, 424], 0, skin, sleeve);
      arm(p, sh.l, [196 + lean, 520], skin, sleeve);
      break;
    }
    case "walk":
    case "trudge": {
      if (pose === "trudge") {
        // S18: shoulders down, slow walk, bucket in the LEFT hand.
        arm(p, sh.l, [176, 612], skin, sleeve);
        bucket(p, 176, 640);
        arm(p, sh.r, [410 + lean, 540], skin, sleeve);
      } else {
        // arms swing opposite the legs.
        const sw = step === 0 ? 1 : -1;
        arm(p, sh.l, [200 + lean - 14 * sw, 500], skin, sleeve);
        arm(p, sh.r, [400 + lean + 14 * sw, 500], skin, sleeve);
      }
      break;
    }
    case "carry": {
      // S05: walk-cycle mid-stride freeze, rod over the shoulder (drawn
      // behind the torso), right hand gripping the rod where it crosses
      // the shoulder (420, 323, ON the rod line), bucket in the left hand.
      arm(p, sh.r, [420, 323], skin, sleeve);
      arm(p, sh.l, [176, 612], skin, sleeve);
      bucket(p, 176, 640);
      break;
    }
    case "startle": {
      // S21 Ujangkeju: frozen mid-step, body leaned BACK -38 in
      // surprise, mouth open, eyes WIDE, right hand FLAT on the chest
      // (open palm, forearm ends at the palm centre), left arm out.
      // The janda leans toward him in basket/tilt (see the
      // lean-toward logic above).
      armPalm(p, sh.r, [400 + lean, 380], [430 + lean, 462], 0, skin, sleeve);
      arm(p, sh.l, [170 + lean, 500], skin, sleeve);
      break;
    }
    case "hope": {
      // S20: chin up (dip -22), brows up, shoulders UP 22 px, right
      // hand FLAT above the brow with palm DOWN shading the eyes
      // (not waving): the forearm runs from the elbow (440, 280)
      // straight to the palm centre (472, 202), NO gap between arm
      // and hand. LEFT hand holding a bucket, leaning forward into
      // the walk.
      arm(p, sh.r, [440 + lean, 280], skin, sleeve, false);
      p.line([[440 + lean, 280], [472 + lean, 202]], skin, 20);
      palm(p, 472 + lean, 202, 150, skin);
      arm(p, sh.l, [176, 612], skin, sleeve);
      bucket(p, 176, 640);
      break;
    }
    case "sweet": {
      // S26: phone at the ear, sweet-talk face, LEFT hand behind the
      // back with crossed fingers VISIBLE at design x about 120,
      // clear of the torso edge (torso edge is x about 205), with
      // only a short sleeve stub crossing to it so the hand reads as
      // behind the back, not hanging at the side.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      p.line([[205 + lean, 610], [148 + lean, 622]], sleeve, 30);
      p.line([[122 + lean, 614], [140 + lean, 636]], skin, 7);
      p.line([[140 + lean, 614], [122 + lean, 636]], skin, 7);
      break;
    }
    case "scheme": {
      // S25: phone at the ear, scheming smirk with narrowed eyes and
      // an ASYMMETRIC sly grin, free hand ON THE HIP with a bent
      // elbow out (not hanging straight down), torso leaning +30.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [168 + lean, 470], skin, sleeve, false);
      p.line([[168 + lean, 470], [232 + lean, 592]], skin, 20);
      grip(p, 232 + lean, 592, skin);
      break;
    }
    case "show": {
      // S09 Ujangkeju: phone held up at face level, tilted toward the
      // left (toward the tetangga), head tilted toward the phone.
      const prev = p.rot;
      p.rot = [rad(-14), 250 + lean, 320];
      phone(p, 250 + lean, 320);
      p.rot = prev;
      arm(p, sh.r, [262 + lean, 362], skin, sleeve);
      arm(p, sh.l, [318 + lean, 400], skin, sleeve);
      break;
    }
    case "pointPhone": {
      // S34: phone BIGGER (70 x 124) raised to shoulder height in the
      // LEFT hand, screen showing the warung photo (gold WARUNG KOPI
      // title, lamps, shelves, counter) facing camera; RIGHT arm
      // extended STRAIGHT out to the side at shoulder height with a
      // clear pointing finger (not a bent arm with the hand at the
      // chin); wide grin, head tilted.
      const prev = p.rot;
      p.rot = [rad(10), 190 + lean, 340];
      phone(p, 190 + lean, 340, 70, 124);
      warungThumb(p, 190 + lean, 340);
      p.rot = prev;
      arm(p, sh.l, [190 + lean, 392], skin, sleeve);
      arm(p, sh.r, [500 + lean, 360], skin, sleeve, false);
      p.line([[500 + lean, 360], [548 + lean, 360]], skin, 12);
      break;
    }
    case "laugh": {
      // S34 janda: head tilted back, laughing open mouth, one hand to
      // the belly, basket in the right hand at her side.
      arm(p, sh.l, [290 + lean, 560], skin, sleeve);
      arm(p, sh.r, [440, 620], skin, sleeve);
      basket(p, 440, 650);
      break;
    }
    case "amused": {
      // S24 janda: one hand to the mouth, head tilt, smiling eyes;
      // basket in the left hand.
      arm(p, sh.r, [330 + lean, 275], skin, sleeve);
      arm(p, sh.l, [160, 620], skin, sleeve);
      basket(p, 160, 650);
      break;
    }
    case "tilt": {
      // S22 janda close-up: head tilt -18, basket IN FRAME at
      // (400, 620) (moved from the frame edge), hand gripping the
      // basket handle at (400, 600), other hand raised slightly
      // toward her chest, soft smile (sweet, not the same serene
      // smile as S21).
      arm(p, sh.r, [400, 600], skin, sleeve);
      grip(p, 400, 600, skin);
      basket(p, 400, 620);
      arm(p, sh.l, [240 + lean, 500], skin, sleeve);
      break;
    }
    case "basket": {
      // S21 janda: standing, head tilt -16, basket in the right hand,
      // slight lean TOWARD Ujangkeju (negative, she is on the right);
      // left hand on the hip so it reads different from tilt.
      arm(p, sh.r, [440, 620], skin, sleeve);
      basket(p, 440, 650);
      arm(p, sh.l, [210 + lean, 580], skin, sleeve);
      break;
    }
    case "stand":
    case "smile":
    default: {
      // stand / smile / idle: arms relaxed at the sides (janda: hands together).
      // Lean and tilt from the pose table keep it from reading as the old
      // default stance.
      if (role === "janda") {
        arm(p, sh.l, [270 + lean, 560], skin, sleeve);
        arm(p, sh.r, [330 + lean, 560], skin, sleeve);
      } else {
        arm(p, sh.l, [196 + lean, 540], skin, sleeve);
        arm(p, sh.r, [404 + lean, 540], skin, sleeve);
      }
      break;
    }
  }
};
