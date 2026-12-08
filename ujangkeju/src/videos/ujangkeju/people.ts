// CHARACTERS for UJANGKEJU DAN BAJU KDM: the people of the story, drawn from code.
// Ricks style (wowo 2026-12-07 07:32): big pale heads, thick black ink
// outline, small bodies, thin stickman limbs, minimal faces (two dot eyes,
// a small mouth, eyebrows), mostly still poses with expression and hand
// changes. Design space 600 x 1000, feet at y 975, like bodyFront in
// toon.ts, so a drawing fills ~85 percent of the canvas height and the
// cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries it at
// scale 1. Roles are story characters, never portraits of real people:
// the janda is a generic beautiful village widow (wowo's "goyounjung"
// is a design cue only, never a likeness or a photo).
// Fill colours stay below the BloomEffect luminance threshold 0.55
// (Trulek batch 4 lesson): pale skin and light blue are kept muted so
// nothing blooms into a glowing blob.
// FIX ROUND 1b (2026-12-08 20:40 adjudication): the Ricks LOOK stays,
// the OLD movement rules return. Every pose has lean + weight shift +
// contrapposto + head tilt, hand acting on the stressed word, and an
// expression change per beat; never the same upright default stance
// twice in a row. Lean shifts the torso top and the head sideways
// (hips stay); tilt rotates the whole head about the neck via Pen.rot;
// dip slides the face features down (bowed, nod) or up (chin up)
// inside the head. No pose is perfectly upright and symmetrical.
import { Pen } from "./toon";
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
const EYE = "#141414";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

export type RoleCfg = {
  skin: string; shirt: string; pants: string;
  hair: "short" | "long" | "cap"; kebaya?: boolean; check?: boolean;
};
export const ROLES: Record<CharRole, RoleCfg> = {
  // Ujangkeju: light blue KDM shirt (the story prop, "KDM" on the chest),
  // dark navy pants, sandals, short dark hair. Same outfit every shot.
  ujangkeju: { skin: SKIN_TAN, shirt: SHIRT_KDM, pants: PANTS_NAVY, hair: "short" },
  // Janda: long dark hair past the shoulders, soft pink kebaya, dark sarong.
  janda: { skin: SKIN_PALE, shirt: KEBAYA_PINK, pants: SARONG_DARK, hair: "long", kebaya: true },
  // Tetangga: brown cap, checkered shirt, brown sarong, bare feet.
  tetangga: { skin: SKIN_WARM, shirt: SHIRT_CHECK, pants: SARONG_BROWN, hair: "cap", check: true },
};

/** one dark eye with a white glint */
const eye = (p: Pen, x: number, y: number, r = 13) => {
  p.dot(x, y, r, EYE);
  p.dot(x - r * 0.35, y - r * 0.35, Math.round(r * 0.35), "#FFFFFF");
};

export type Expr = "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy" | "surprised" | "half" | "grin" | "sheepish" | "sweet" | "scheming" | "laugh" | "hopeful" | "amused" | "bored" | "biggrin" | "listen";

/** minimal face: two eyes, eyebrows, small mouth. expr shifts brows and mouth. */
const face = (p: Pen, cx: number, cy: number, expr: Expr, lashes = false) => {
  // eyes: half-closed are short horizontal lines, laughing are closed
  // happy arcs, surprised are wide; scheming are NARROWED short lines
  // (not dots); bored are half-lidded lines; the rest are dot eyes.
  if (expr === "half") {
    p.line([[cx - 56, cy - 8], [cx - 28, cy - 8]], INK, 8);
    p.line([[cx + 28, cy - 8], [cx + 56, cy - 8]], INK, 8);
  } else if (expr === "scheming") {
    p.line([[cx - 58, cy - 8], [cx - 26, cy - 8]], INK, 7);
    p.line([[cx + 26, cy - 8], [cx + 58, cy - 8]], INK, 7);
  } else if (expr === "bored") {
    p.line([[cx - 56, cy - 6], [cx - 28, cy - 6]], INK, 7);
    p.line([[cx + 28, cy - 6], [cx + 56, cy - 6]], INK, 7);
  } else if (expr === "laugh") {
    p.arc(cx - 42, cy - 8, 16, 10, 180, 360, 6);
    p.arc(cx + 42, cy - 8, 16, 10, 180, 360, 6);
  } else {
    eye(p, cx - 42, cy - 8, expr === "surprised" || expr === "listen" ? 16 : 13);
    eye(p, cx + 42, cy - 8, expr === "surprised" || expr === "listen" ? 16 : 13);
  }
  if (lashes) {
    // two short lash lines on the outer corners.
    p.line([[cx - 58, cy - 22], [cx - 70, cy - 32]], INK, 6);
    p.line([[cx + 58, cy - 22], [cx + 70, cy - 32]], INK, 6);
  }
  // brows: [leftY, leftInner, rightY, rightInner]; inner tilts the brow
  // down toward the middle (angry) or up (sad, sweet).
  let b: [number, number, number, number] = [cy - 46, 0, cy - 46, 0];
  if (expr === "raised") b = [cy - 54, 0, cy - 46, 0];
  else if (expr === "grin") b = [cy - 52, -4, cy - 52, -4];
  else if (expr === "stern" || expr === "grumpy") b = [cy - 38, 10, cy - 38, 10];
  else if (expr === "sad") b = [cy - 50, -8, cy - 50, -8];
  else if (expr === "surprised") b = [cy - 58, 0, cy - 58, 0];
  else if (expr === "sheepish") b = [cy - 52, -8, cy - 44, 2];
  else if (expr === "sweet") b = [cy - 54, -6, cy - 54, -6];
  else if (expr === "scheming") b = [cy - 58, 0, cy - 44, 0];
  else if (expr === "laugh") b = [cy - 54, -4, cy - 54, -4];
  else if (expr === "hopeful") b = [cy - 56, -4, cy - 56, -4];
  else if (expr === "amused") b = [cy - 52, -2, cy - 52, -2];
  else if (expr === "bored") b = [cy - 36, 6, cy - 36, 6];
  else if (expr === "listen") b = [cy - 58, -2, cy - 58, -2];
  else if (expr === "biggrin") b = [cy - 54, -4, cy - 54, -4];
  p.line([[cx - 66, b[0] - b[1]], [cx - 20, b[0] + b[1]]], INK, 10);
  p.line([[cx + 20, b[2] + b[3]], [cx + 66, b[2] - b[3]]], INK, 10);
  // mouths.
  if (expr === "smile" || expr === "hopeful" || expr === "amused") p.arc(cx, cy + 34, expr === "amused" ? 24 : 22, 12, 10, 170, 5);
  else if (expr === "grin") p.arc(cx, cy + 32, 34, 20, 10, 170, 6);
  else if (expr === "biggrin") {
    p.arc(cx, cy + 30, 46, 30, 10, 170, 6);
    p.ell(cx, cy + 44, 24, 16, "#5A2018", 6);
  }
  else if (expr === "shout") p.ell(cx, cy + 42, 20, 26, "#5A2018", 8);
  else if (expr === "surprised") p.ell(cx, cy + 42, 18, 24, "#5A2018", 8);
  else if (expr === "sad") p.arc(cx, cy + 56, 22, 12, 190, 350, 8);
  else if (expr === "half") p.arc(cx, cy + 36, 20, 10, 10, 170, 5);
  else if (expr === "sheepish") p.arc(cx + 8, cy + 36, 22, 12, 20, 160, 5);
  else if (expr === "sweet") p.arc(cx, cy + 34, 20, 11, 10, 170, 5);
  else if (expr === "scheming") p.arc(cx + 12, cy + 34, 18, 10, 30, 150, 5);
  else if (expr === "raised") p.ell(cx, cy + 40, 12, 9, "#5A2018", 6);
  else if (expr === "listen") p.ell(cx, cy + 40, 10, 8, "#5A2018", 6);
  else if (expr === "laugh") {
    p.ell(cx, cy + 44, 26, 30, "#5A2018", 8);
    p.ell(cx, cy + 58, 13, 9, "#B85A5A", 0);
  } else p.line([[cx - 18, cy + 36], [cx + 18, cy + 36]], INK, 8);
};

/** open palm: a palm ellipse PLUS 4 separate finger lines fanning out
 *  PLUS a thumb line, all skin with ink outline. angle deg is the
 *  direction the fingers point: 0 = up, 90 = right, 180 = down,
 *  -90 = left. A raised hand must read as an open palm with visible
 *  fingers, never a fist (batch 1b: every raised hand rendered as a
 *  closed fist/blob from p.ell). */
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
    p.line([[bx, by], [bx + fx * lens[i], by + fy * lens[i]]], skin, 9);
  }
  const tx = x + px * 20, ty = y + py * 20;
  p.line([[tx, ty], [tx + px * 22 - fx * 10, ty + py * 22 - fy * 10]], skin, 9);
};

/** big pale head with hair. head centre (300 + leanX, 210 + yOff), rx 105, ry 125.
 *  tilt rotates the whole head about the neck (300 + leanX, 330) so a tilt
 *  READS; dip slides the face features down (bowed, nod) or up (chin up). */
const head = (p: Pen, cfg: RoleCfg, expr: Expr, tilt = 0, leanX = 0, dip = 0, yOff = 0) => {
  const cx = 300 + leanX, cy = 210 + yOff;
  const prev = p.rot;
  if (tilt) p.rot = [rad(tilt), cx, 330 + yOff];
  if (cfg.hair === "long") {
    // long hair behind the head, NARROWED in fix 1b so the pink kebaya
    // shows: plus/minus 95 wide, down to y +200 only (was plus/minus
    // 128-132 down to y +290, which buried the whole torso).
    p.poly([[cx - 95, cy - 60], [cx - 98, cy + 160], [cx - 80, cy + 200], [cx + 80, cy + 200], [cx + 98, cy + 160], [cx + 95, cy - 60]], HAIR_DARK, 10);
  }
  p.ell(cx, cy, 105, 125, cfg.skin, 12);
  if (cfg.hair === "short") {
    // short dark hair: a cap on top of the head.
    p.ell(cx, cy - 78, 100, 55, HAIR_SHORT, 8, 180, 360);
  } else if (cfg.hair === "cap") {
    // brown cap with a small brim, grey-streaked hair at the sides.
    p.ell(cx, cy - 92, 104, 44, CAP_BROWN, 10);
    p.ell(cx, cy - 104, 58, 26, CAP_BROWN, 8);
    p.line([[cx - 104, cy - 60], [cx - 96, cy - 20]], "#8A8A8A", 6);
    p.line([[cx + 104, cy - 60], [cx + 96, cy - 20]], "#8A8A8A", 6);
  }
  face(p, cx, cy + dip, expr, cfg.hair === "long");
  if (cfg.hair === "long") {
    // two front strands framing the face, narrowed to plus/minus 88-96,
    // width 10 (was plus/minus 108-116, width 16).
    p.line([[cx - 88, cy - 40], [cx - 96, cy + 180]], HAIR_DARK, 10);
    p.line([[cx + 88, cy - 40], [cx + 96, cy + 180]], HAIR_DARK, 10);
  }
  p.rot = prev;
};

/** small torso: shoulders at y 340, waist at y 620. lean shifts the
 *  shoulder line sideways (hips stay), so the body reads a weight shift.
 *  Returns the shoulder points. */
const torso = (p: Pen, cfg: RoleCfg, lean = 0, yOff = 0, shoulderUp = 0): { l: P2; r: P2 } => {
  const top = 352 + yOff - shoulderUp, waist = 620 + yOff;
  const pts: P2[] = [[212 + lean, top], [388 + lean, top], [402, waist], [198, waist]];
  p.poly(pts, cfg.shirt, 12);
  // cel shade: a soft dark crescent on the side away from the light.
  p.shadedFill(pts, cfg.shirt, "#C9C2B2", rad(200), 120);
  if (cfg.check) {
    // checkered shirt: a grid clipped to the torso.
    p.clip(pts, () => {
      for (let x = 212; x <= 402; x += 34) p.line([[x, top], [x, waist]], "#5A4630", 4);
      for (let y = top; y <= waist; y += 34) p.line([[198, y], [402, y]], "#5A4630", 4);
    });
  }
  if (cfg.kebaya) {
    // kebaya: a centre placket line and a small collar.
    p.line([[300 + lean, top], [300, waist]], "#8A3A52", 6);
    p.poly([[268 + lean, top], [332 + lean, top], [300 + lean * 0.5, 386 + yOff - shoulderUp]], "#8A3A52", 6);
  }
  return { l: [212 + lean, top + 8], r: [388 + lean, top + 8] };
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

/** thin stickman legs. step 0..1: 0 = feet together, 1 = full stride.
 *  fwd 1 = frozen mid-step: the trailing foot lifts slightly, the front
 *  foot plants further out. lean shifts the knees with the weight. */
const legs = (p: Pen, cfg: RoleCfg, step: number, lean = 0, fwd = 0) => {
  const hip: P2 = [300, 620];
  const s = step * 55;
  const lFoot: P2 = [300 - 42 - s, 975 - (fwd ? 28 : 0)];
  const rFoot: P2 = [300 + 42 + s + (fwd ? 22 : 0), 975];
  const lKnee: P2 = [lerp(hip[0], lFoot[0], 0.5) + lean, 800];
  const rKnee: P2 = [lerp(hip[0], rFoot[0], 0.5) + lean, 800];
  p.line([hip, lKnee, lFoot], cfg.pants, 20);
  p.line([hip, rKnee, rFoot], cfg.pants, 20);
  // shoes: small dark ellipses at the feet (sandals for Ujangkeju).
  p.ell(lFoot[0], lFoot[1] - 6, 26, 12, "#20242A", 6);
  p.ell(rFoot[0], rFoot[1] - 6, 26, 12, "#20242A", 6);
};

/** seated legs, rebuilt from scratch in fix round 2 (the old version
 *  kept the figure at full standing height). Head centre sits 220 px
 *  lower than standing (y 430 vs 210); hips at y 870 with a visible
 *  seat under them; sharp knee angle: thigh near horizontal, knee at
 *  or above the hip line, shin down to feet at y 965. Fishing: knees
 *  up high, feet close under the knees. Porch (stretched): knees only
 *  slightly bent, feet stretched forward on the lower step. */
const legsSeated = (p: Pen, cfg: RoleCfg, stretched = false) => {
  const hip: P2 = [300, 870];
  // visible seat under the hips (bank / porch step), drawn first.
  p.poly([[176, 866], [424, 866], [424, 902], [176, 902]], "#6E4A2A", 6);
  if (stretched) {
    p.line([hip, [228, 902], [152, 965]], cfg.pants, 20);
    p.line([hip, [372, 902], [448, 965]], cfg.pants, 20);
    p.ell(152, 959, 28, 12, "#20242A", 6);
    p.ell(448, 959, 28, 12, "#20242A", 6);
  } else {
    p.line([hip, [188, 858], [172, 965]], cfg.pants, 20);
    p.line([hip, [412, 858], [428, 965]], cfg.pants, 20);
    p.ell(172, 959, 28, 12, "#20242A", 6);
    p.ell(428, 959, 28, 12, "#20242A", 6);
  }
};

/** kneeling legs, rebuilt in fix round 2: one knee clearly DOWN on the
 *  ground (knee y about 955) with the foot trailing behind, one knee
 *  UP (knee y about 780) with the foot planted at y 975. */
const legsKneel = (p: Pen, cfg: RoleCfg) => {
  const hip: P2 = [300, 620];
  p.line([hip, [232, 952], [178, 968]], cfg.pants, 20);
  p.line([hip, [392, 780], [420, 975]], cfg.pants, 20);
  p.ell(178, 962, 26, 12, "#20242A", 6);
  p.ell(420, 969, 26, 12, "#20242A", 6);
};

/** weight-shift legs (S14 wiseUp): one knee visibly bent, hips shifted
 *  toward the bent leg, so the stance reads a weight shift, not an
 *  A-pose. Left leg straight and planted, right knee bent forward. */
const legsWeightShift = (p: Pen, cfg: RoleCfg, lean = 0) => {
  const hip: P2 = [300 + lean * 0.5, 620];
  p.line([hip, [262 + lean, 800], [238, 975]], cfg.pants, 20);
  p.line([hip, [372 + lean, 752], [408, 975]], cfg.pants, 20);
  p.ell(238, 969, 26, 12, "#20242A", 6);
  p.ell(408, 969, 26, 12, "#20242A", 6);
};

/** one thin arm from a shoulder point to a hand point, with a hand dot. */
const arm = (p: Pen, from: P2, to: P2, skin: string, sleeve: string) => {
  const mid: P2 = [lerp(from[0], to[0], 0.55), lerp(from[1], to[1], 0.55)];
  p.line([from, mid, to], sleeve, 20);
  p.dot(to[0], to[1], 14, skin);
};

/** a phone in the hand: dark rounded rectangle with a light screen. */
const phone = (p: Pen, x: number, y: number, w = 54, h = 96) => {
  p.poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#20242A", 8);
  p.poly([[x - w / 2 + 6, y - h / 2 + 6], [x + w / 2 - 6, y - h / 2 + 6], [x + w / 2 - 6, y + h / 2 - 6], [x - w / 2 + 6, y + h / 2 - 6]], "#2E4A3A", 4);
};

/** phone held to an ear: the phone OVERLAPS the ear (head edge x ~404 at
 *  y 230, phone centre x 412 right / 188 left), the hand sits at the
 *  phone's bottom edge so it reads as actually holding it. */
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

/** a fishing rod in the hands, angled up to the right, with a line. */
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
 *  (trailing foot lifted). No pose is upright and symmetrical. */
type PoseCfg = { lean: number; tilt: number; dip?: number; expr: Expr; step?: number; fwd?: number; shoulderUp?: number };
const POSE: Record<CharPose | NewPose, PoseCfg> = {
  // FIX ROUND 2: amplified acting. Minimums |lean| >= 18 px and
  // |tilt| >= 8 deg on every pose, key poses 30-55 px / 12-20 deg.
  // Explicit per-shot exceptions in the task: wiseUp head level
  // (tilt 0) and nod tilt +6 with dip +28 (the nod IS the tilt).
  ngambek: { lean: -18, tilt: -8, expr: "grumpy" },
  phone: { lean: 18, tilt: 8, expr: "calm" },
  phoneHip: { lean: -30, tilt: -12, expr: "stern" },
  phoneListen: { lean: -20, tilt: 10, expr: "listen" },
  shout: { lean: 20, tilt: -8, dip: 8, expr: "shout" },
  walk: { lean: 20, tilt: 8, expr: "calm" },
  proud: { lean: -18, tilt: -8, expr: "grin" },
  fish: { lean: 20, tilt: 8, expr: "bored" },
  tap: { lean: 18, tilt: -8, dip: 14, expr: "calm" },
  peek: { lean: 26, tilt: 10, expr: "raised" },
  wise: { lean: -22, tilt: -10, expr: "smile" },
  hangup: { lean: -18, tilt: 8, dip: 14, expr: "bored" },
  trudge: { lean: 18, tilt: -8, dip: 12, expr: "sad" },
  stand: { lean: -18, tilt: -10, expr: "smile" },
  smile: { lean: -18, tilt: 10, expr: "smile" },
  kneel: { lean: 22, tilt: -10, expr: "hopeful" },
  wedding: { lean: 22, tilt: 10, expr: "biggrin" },
  pockets: { lean: -20, tilt: -10, dip: 6, expr: "sheepish", shoulderUp: 16 },
  foto: { lean: 20, tilt: -10, expr: "calm" },
  porch: { lean: -22, tilt: 12, expr: "smile" },
  point: { lean: 22, tilt: -10, expr: "biggrin" },
  ask: { lean: 20, tilt: -8, expr: "hopeful" },
  wiseUp: { lean: 24, tilt: 0, expr: "smile" },
  nod: { lean: -18, tilt: 6, dip: 28, expr: "half" },
  dismiss: { lean: -22, tilt: 12, expr: "calm" },
  startle: { lean: -28, tilt: -12, expr: "surprised", step: 1, fwd: 1 },
  hope: { lean: 18, tilt: -8, dip: -22, expr: "hopeful", step: 1, fwd: 1, shoulderUp: 16 },
  cheer: { lean: 22, tilt: 12, expr: "biggrin" },
  sweet: { lean: 18, tilt: -10, expr: "sweet" },
  scheme: { lean: 20, tilt: 10, dip: 12, expr: "scheming" },
  pointPhone: { lean: 22, tilt: -12, expr: "biggrin" },
  laugh: { lean: -20, tilt: -12, dip: -16, expr: "laugh" },
  tilt: { lean: -20, tilt: -14, expr: "sweet" },
  basket: { lean: -20, tilt: -12, expr: "smile" },
  carry: { lean: 20, tilt: 8, expr: "smile", step: 1, fwd: 1 },
  show: { lean: 18, tilt: -8, expr: "smile" },
  amused: { lean: -18, tilt: -10, expr: "amused" },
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
  // Seated figures: head centre 220 px lower than standing (y 430 vs
  // 210). Thread yOff through torso, head, KDM text and the seated arms.
  const yOff = seated ? 220 : 0;
  // legs first (behind the torso), then back props, torso, head, arms.
  if (pose === "kneel") legsKneel(p, cfg);
  else if (pose === "wiseUp") legsWeightShift(p, cfg, lean);
  else if (seated) legsSeated(p, cfg, pose === "porch");
  else legs(p, cfg, step, lean, pc.fwd ?? 0);
  if (pose === "carry") rodShoulder(p);
  const sh = torso(p, cfg, lean, yOff, pc.shoulderUp ?? 0);
  if (role === "ujangkeju") kdmText(p, lean, yOff);
  head(p, cfg, pc.expr, tilt, lean, pc.dip ?? 0, yOff);
  const skin = cfg.skin, sleeve = cfg.shirt;
  switch (pose) {
    case "ngambek": {
      // arms crossed over the chest, body leaned, head tilted.
      p.line([sh.l, [360 + lean, 470], [420 + lean, 450]], sleeve, 20);
      p.dot(420 + lean, 450, 14, skin);
      p.line([sh.r, [240 + lean, 500], [180 + lean, 480]], sleeve, 20);
      p.dot(180 + lean, 480, 14, skin);
      break;
    }
    case "phone": {
      // phone OVERLAPPING the right ear, left hand on the hip.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [218 + lean, 580], skin, sleeve);
      break;
    }
    case "phoneHip": {
      // S03: phone at the RIGHT ear, LEFT hand on the hip, stern brows
      // hard down, lean left. Reads different from S12 (left ear,
      // lean back, hand on chest).
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [218 + lean, 580], skin, sleeve);
      break;
    }
    case "phoneListen": {
      // S12: phone at the LEFT ear, RIGHT hand FLAT on the chest
      // (open palm), leaning BACK away from the phone, head tilted,
      // eyes wide, small mouth.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [340 + lean, 470], skin, sleeve);
      palm(p, 348 + lean, 462, 0, skin);
      break;
    }
    case "shout": {
      // phone at the left ear, right finger jabbing up on the stressed word.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      const elbow: P2 = [430 + lean, 280];
      const hand: P2 = [462 + lean, 190];
      arm(p, sh.r, elbow, skin, sleeve);
      p.line([elbow, hand], skin, 18);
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
      // FORWARD toward the rod, both hands on the rod, rod angled to
      // the water, flat BORED stare.
      rod(p, 330, 560 + yOff);
      arm(p, sh.l, [270 + lean, 560 + yOff], skin, sleeve);
      arm(p, sh.r, [390 + lean, 560 + yOff], skin, sleeve);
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
      // height, OPEN palm out. NOT a wave: the hand sits at the brow,
      // not up beside the head.
      arm(p, sh.r, [430 + lean, 290], skin, sleeve);
      palm(p, 462 + lean, 205, 0, skin);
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
      arm(p, sh.r, elbow, skin, sleeve);
      p.line([elbow, hand], skin, 18);
      palm(p, hand[0], hand[1], 0, skin);
      break;
    }
    case "wiseUp": {
      // S14 "Sabar, Nak": right hand raised HIGH palm-out STATIC (no
      // phase), phone in the LEFT hand at the left ear, torso leaning
      // FORWARD +24 with a visibly bent front knee (legsWeightShift),
      // head level.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [430 + lean, 300], skin, sleeve);
      p.line([[430 + lean, 300], [462 + lean, 210]], skin, 18);
      palm(p, 462 + lean, 188, 0, skin);
      break;
    }
    case "nod": {
      // S15 "Kamu harus kuat": hand LOWER than S14 (mid chest height,
      // not raised high), head bowed deep (dip +28, chin tucked),
      // eyes half closed, small wise smile, phone at the ear.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [430 + lean, 340], skin, sleeve);
      p.line([[430 + lean, 340], [452 + lean, 380]], skin, 18);
      palm(p, 452 + lean, 380, 0, skin);
      break;
    }
    case "dismiss": {
      // S16 "Bapak lagi sibuk": NO mirror (the KDM text must never
      // mirror). 3/4 turn feel from the lean + head shift: right arm
      // swung OUT sideways in a clear dismissive wave with an OPEN
      // palm, head tilted AWAY from the phone, mouth a flat busy
      // line (calm expr, NOT surprised). Phone lowering in the left hand.
      phone(p, 190 + lean, 420);
      arm(p, sh.l, [180 + lean, 440], skin, sleeve);
      arm(p, sh.r, [440 + lean, 400], skin, sleeve);
      p.line([[440 + lean, 400], [478 + lean, 372]], skin, 18);
      palm(p, 492 + lean, 356, 45, skin);
      break;
    }
    case "hangup": {
      // S17: phone lowered BEHIND the thigh, face bored (flat mouth,
      // lowered brows, half-lidded eyes), slouched shoulders, head
      // tilted down to one side. Reads different from S16 (no open
      // mouth, no wave).
      phone(p, 430 + lean, 650);
      arm(p, sh.r, [410 + lean, 640], skin, sleeve);
      arm(p, sh.l, [196 + lean, 540], skin, sleeve);
      break;
    }
    case "foto": {
      // phone LOWER (y 360) and TILTED so the face reads; arms lower.
      // The phone top (y ~308) stays below the mouth (y ~246).
      const prev = p.rot;
      p.rot = [rad(-12), 300 + lean, 360];
      phone(p, 300 + lean, 360, 60, 104);
      p.rot = prev;
      arm(p, sh.l, [250 + lean, 380], skin, sleeve);
      arm(p, sh.r, [350 + lean, 380], skin, sleeve);
      break;
    }
    case "pockets": {
      // hands TUCKED, pocket linings BIG and white (large visible
      // triangles at the waist), shrug = shoulders UP 16 px
      // (shoulderUp in the pose table), head tilted, sheepish grin
      // with one brow raised.
      p.line([sh.l, [198 + lean, 480], [250 + lean, 600]], sleeve, 20);
      p.dot(250 + lean, 600, 14, skin);
      p.line([sh.r, [402 + lean, 480], [350 + lean, 600]], sleeve, 20);
      p.dot(350 + lean, 600, 14, skin);
      p.poly([[208 + lean, 588], [262 + lean, 588], [235 + lean, 648]], "#FFFFFF", 6);
      p.poly([[338 + lean, 588], [392 + lean, 588], [365 + lean, 648]], "#FFFFFF", 6);
      break;
    }
    case "kneel": {
      // one knee down (legsKneel), right hand out toward the janda,
      // OPEN palm.
      arm(p, sh.r, [470 + lean, 430], skin, sleeve);
      palm(p, 484 + lean, 424, 90, skin);
      arm(p, sh.l, [200 + lean, 520], skin, sleeve);
      break;
    }
    case "wedding": {
      // Joined hands at SHOULDER height (design y about 360): the two
      // hands MEET at one world point (world x about 0.8): Ujangkeju
      // right hand design (488, 360), janda left hand design (112, 360),
      // drawn as overlapping open palms. Lean toward each other
      // amplified to +/-22, heads tilted inward +/-10, wide grins.
      if (role === "janda") {
        arm(p, sh.l, [120, 360], skin, sleeve);
        palm(p, 112, 360, 0, skin);
        arm(p, sh.r, [404, 540], skin, sleeve);
      } else {
        arm(p, sh.r, [480, 360], skin, sleeve);
        palm(p, 488, 360, 0, skin);
        arm(p, sh.l, [196, 540], skin, sleeve);
      }
      break;
    }
    case "cheer": {
      // S28: joined hands raised HIGH above the heads and actually
      // TOUCHING at one world point (world x about 0.81): Ujangkeju
      // right hand design (488, 120), janda left hand design (112, 120),
      // drawn as overlapping open palms. Higher than wedding (y 360),
      // bigger smiles (biggrin), lean in, heads tilted together.
      if (role === "janda") {
        arm(p, sh.l, [130, 130], skin, sleeve);
        palm(p, 112, 120, 0, skin);
        arm(p, sh.r, [432, 210], skin, sleeve);
      } else {
        arm(p, sh.r, [470, 130], skin, sleeve);
        palm(p, 488, 120, 0, skin);
        arm(p, sh.l, [168, 210], skin, sleeve);
      }
      break;
    }
    case "porch": {
      // Sitting relaxed on the porch steps, head 220 px lower than
      // standing, leaning BACK on the hands (arms extended behind to
      // the steps), legs stretched forward, heads tilted toward each
      // other, warm relaxed smiles.
      arm(p, sh.l, [170 + lean, 700 + yOff], skin, sleeve);
      arm(p, sh.r, [430 + lean, 700 + yOff], skin, sleeve);
      break;
    }
    case "point": {
      // right arm out pointing (at the phone, then at the house in S34).
      arm(p, sh.r, [480 + lean, 430], skin, sleeve);
      p.line([[480 + lean, 430], [520 + lean, 430]], skin, 14);
      arm(p, sh.l, [196 + lean, 540], skin, sleeve);
      break;
    }
    case "ask": {
      // right arm out to the side, OPEN palm up, inviting.
      arm(p, sh.r, [478 + lean, 430], skin, sleeve);
      palm(p, 492 + lean, 424, 0, skin);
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
      // behind the torso), right hand gripping the rod, bucket in the
      // left hand.
      arm(p, sh.r, [420, 323], skin, sleeve);
      arm(p, sh.l, [176, 612], skin, sleeve);
      bucket(p, 176, 640);
      break;
    }
    case "startle": {
      // S21 Ujangkeju: frozen mid-step, body leaned BACK -28 in
      // surprise, mouth open, eyes wide, right hand FLAT on the chest
      // (open palm), left arm out. The janda leans toward him in
      // basket/tilt (see the lean-toward logic above).
      arm(p, sh.r, [420 + lean, 470], skin, sleeve);
      palm(p, 428 + lean, 462, 0, skin);
      arm(p, sh.l, [170 + lean, 500], skin, sleeve);
      break;
    }
    case "hope": {
      // S20: chin up (dip -22), brows up, shoulders UP 16 px, right
      // hand FLAT above the brow with palm DOWN shading the eyes
      // (not waving), LEFT hand holding a bucket, leaning forward
      // into the walk.
      arm(p, sh.r, [430 + lean, 290], skin, sleeve);
      palm(p, 470 + lean, 200, 150, skin);
      arm(p, sh.l, [176, 612], skin, sleeve);
      bucket(p, 176, 640);
      break;
    }
    case "sweet": {
      // S26: phone at the ear, sweet-talk face, LEFT hand behind the
      // back with crossed fingers VISIBLE at design x about 120,
      // clear of the torso edge (torso edge is x about 198), with
      // only a short sleeve stub crossing to it so the hand reads as
      // behind the back, not hanging at the side.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      p.line([[200 + lean, 610], [148 + lean, 622]], sleeve, 20);
      p.line([[122 + lean, 614], [140 + lean, 636]], skin, 7);
      p.line([[140 + lean, 614], [122 + lean, 636]], skin, 7);
      break;
    }
    case "scheme": {
      // S25: phone at the ear, scheming smirk with narrowed eyes,
      // free hand ON THE HIP (not hanging), torso leaning +20.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [218 + lean, 580], skin, sleeve);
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
      // LEFT hand, screen showing the warung photo (gold roof, dark
      // door) facing camera; RIGHT arm extended STRAIGHT out to the
      // side at shoulder height with a clear pointing finger (not a
      // bent arm with the hand at the chin); wide grin, head tilted.
      const prev = p.rot;
      p.rot = [rad(10), 190 + lean, 340];
      phone(p, 190 + lean, 340, 70, 124);
      p.poly([[168 + lean, 336], [212 + lean, 336], [190 + lean, 308]], "#C9A227", 4);
      p.poly([[182 + lean, 336], [198 + lean, 336], [198 + lean, 356], [182 + lean, 356]], "#5A3A28", 3);
      p.rot = prev;
      arm(p, sh.l, [190 + lean, 392], skin, sleeve);
      arm(p, sh.r, [500 + lean, 360], skin, sleeve);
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
      // S22 janda close-up: head tilt -14, basket IN FRAME at
      // (400, 620) (moved from the frame edge), other hand raised
      // slightly toward her chest, soft smile (sweet, not the same
      // serene smile as S21).
      arm(p, sh.r, [400, 620], skin, sleeve);
      basket(p, 400, 620);
      arm(p, sh.l, [240 + lean, 500], skin, sleeve);
      break;
    }
    case "basket": {
      // S21 janda: standing, head tilt -12, basket in the right hand,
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
