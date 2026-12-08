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

export type Expr = "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy" | "surprised" | "half" | "grin" | "sheepish" | "sweet" | "scheming" | "laugh" | "hopeful" | "amused";

/** minimal face: two eyes, eyebrows, small mouth. expr shifts brows and mouth. */
const face = (p: Pen, cx: number, cy: number, expr: Expr, lashes = false) => {
  // eyes: half-closed are short horizontal lines, laughing are closed
  // happy arcs, surprised are wide; the rest are the usual dot eyes.
  if (expr === "half") {
    p.line([[cx - 56, cy - 8], [cx - 28, cy - 8]], INK, 8);
    p.line([[cx + 28, cy - 8], [cx + 56, cy - 8]], INK, 8);
  } else if (expr === "laugh") {
    p.arc(cx - 42, cy - 8, 16, 10, 180, 360, 6);
    p.arc(cx + 42, cy - 8, 16, 10, 180, 360, 6);
  } else {
    eye(p, cx - 42, cy - 8, expr === "surprised" ? 16 : 13);
    eye(p, cx + 42, cy - 8, expr === "surprised" ? 16 : 13);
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
  p.line([[cx - 66, b[0] - b[1]], [cx - 20, b[0] + b[1]]], INK, 10);
  p.line([[cx + 20, b[2] + b[3]], [cx + 66, b[2] - b[3]]], INK, 10);
  // mouths.
  if (expr === "smile" || expr === "hopeful" || expr === "amused") p.arc(cx, cy + 34, expr === "amused" ? 24 : 22, 12, 10, 170, 5);
  else if (expr === "grin") p.arc(cx, cy + 32, 34, 20, 10, 170, 6);
  else if (expr === "shout") p.ell(cx, cy + 42, 20, 26, "#5A2018", 8);
  else if (expr === "surprised") p.ell(cx, cy + 42, 18, 24, "#5A2018", 8);
  else if (expr === "sad") p.arc(cx, cy + 56, 22, 12, 190, 350, 8);
  else if (expr === "half") p.arc(cx, cy + 36, 20, 10, 10, 170, 5);
  else if (expr === "sheepish") p.arc(cx + 8, cy + 36, 22, 12, 20, 160, 5);
  else if (expr === "sweet") p.arc(cx, cy + 34, 20, 11, 10, 170, 5);
  else if (expr === "scheming") p.arc(cx + 12, cy + 34, 18, 10, 30, 150, 5);
  else if (expr === "raised") p.ell(cx, cy + 40, 12, 9, "#5A2018", 6);
  else if (expr === "laugh") {
    p.ell(cx, cy + 44, 26, 30, "#5A2018", 8);
    p.ell(cx, cy + 58, 13, 9, "#B85A5A", 0);
  } else p.line([[cx - 18, cy + 36], [cx + 18, cy + 36]], INK, 8);
};

/** big pale head with hair. head centre (300 + leanX, 210), rx 105, ry 125.
 *  tilt rotates the whole head about the neck (300 + leanX, 330) so a tilt
 *  READS; dip slides the face features down (bowed, nod) or up (chin up). */
const head = (p: Pen, cfg: RoleCfg, expr: Expr, tilt = 0, leanX = 0, dip = 0) => {
  const cx = 300 + leanX, cy = 210;
  const prev = p.rot;
  if (tilt) p.rot = [rad(tilt), cx, 330];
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
const torso = (p: Pen, cfg: RoleCfg, lean = 0): { l: P2; r: P2 } => {
  const pts: P2[] = [[212 + lean, 352], [388 + lean, 352], [402, 620], [198, 620]];
  p.poly(pts, cfg.shirt, 12);
  // cel shade: a soft dark crescent on the side away from the light.
  p.shadedFill(pts, cfg.shirt, "#C9C2B2", rad(200), 120);
  if (cfg.check) {
    // checkered shirt: a grid clipped to the torso.
    p.clip(pts, () => {
      for (let x = 212; x <= 402; x += 34) p.line([[x, 352], [x, 620]], "#5A4630", 4);
      for (let y = 352; y <= 620; y += 34) p.line([[198, y], [402, y]], "#5A4630", 4);
    });
  }
  if (cfg.kebaya) {
    // kebaya: a centre placket line and a small collar.
    p.line([[300 + lean, 352], [300, 620]], "#8A3A52", 6);
    p.poly([[268 + lean, 352], [332 + lean, 352], [300 + lean * 0.5, 386]], "#8A3A52", 6);
  }
  return { l: [212 + lean, 360], r: [388 + lean, 360] };
};

/** the "KDM" chest text on Ujangkeju's shirt, drawn from code. */
const kdmText = (p: Pen, lean = 0) => {
  const g = p.g;
  g.save();
  g.font = "bold 46px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = SHIRT_KDM_DARK;
  g.fillText("KDM", 300 + lean * 0.6, 470);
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

/** seated legs: hips LOW at the seat, knees bent UP (thigh near
 *  horizontal), feet FORWARD on the ground. The sharp knee angle is
 *  what makes sitting read; the old near-straight legs read as standing.
 *  (fishing S07, porch S32). */
const legsSeated = (p: Pen, cfg: RoleCfg) => {
  const hip: P2 = [300, 640];
  p.line([hip, [205, 700], [175, 965]], cfg.pants, 20);
  p.line([hip, [395, 700], [425, 965]], cfg.pants, 20);
  p.ell(175, 959, 28, 12, "#20242A", 6);
  p.ell(425, 959, 28, 12, "#20242A", 6);
};

/** kneeling legs: one knee on the ground, one knee up (S23). */
const legsKneel = (p: Pen, cfg: RoleCfg) => {
  const hip: P2 = [300, 620];
  p.line([hip, [240, 800], [220, 960]], cfg.pants, 20);
  p.line([hip, [370, 760], [420, 975]], cfg.pants, 20);
  p.ell(220, 954, 26, 12, "#20242A", 6);
  p.ell(420, 969, 26, 12, "#20242A", 6);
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
export type NewPose = "wiseUp" | "nod" | "dismiss" | "startle" | "hope" | "cheer" | "sweet" | "scheme" | "pointPhone" | "laugh" | "tilt" | "basket" | "carry" | "show" | "amused";

/** per-pose acting: lean px (torso top + head shift, hips stay), tilt deg
 *  (head rotation about the neck), dip px (face slide: + bowed down,
 *  - chin up), expr, step (fixed stride: 1 = frozen mid-step) and fwd
 *  (trailing foot lifted). No pose is upright and symmetrical. */
type PoseCfg = { lean: number; tilt: number; dip?: number; expr: Expr; step?: number; fwd?: number };
const POSE: Record<CharPose | NewPose, PoseCfg> = {
  ngambek: { lean: -10, tilt: -6, expr: "grumpy" },
  phone: { lean: 8, tilt: 5, expr: "calm" },
  shout: { lean: 14, tilt: -4, dip: 8, expr: "shout" },
  walk: { lean: 10, tilt: 3, expr: "calm" },
  proud: { lean: -8, tilt: -4, expr: "grin" },
  fish: { lean: 16, tilt: 4, expr: "half" },
  tap: { lean: 6, tilt: 0, dip: 14, expr: "calm" },
  peek: { lean: 20, tilt: 8, expr: "raised" },
  wise: { lean: 10, tilt: -3, expr: "smile" },
  hangup: { lean: -8, tilt: 6, expr: "calm" },
  trudge: { lean: -12, tilt: 0, dip: 10, expr: "sad" },
  stand: { lean: 6, tilt: -4, expr: "calm" },
  smile: { lean: -6, tilt: 6, expr: "smile" },
  kneel: { lean: 14, tilt: -5, expr: "hopeful" },
  wedding: { lean: 14, tilt: 5, expr: "grin" },
  pockets: { lean: -8, tilt: -7, dip: 6, expr: "sheepish" },
  foto: { lean: 6, tilt: -4, expr: "calm" },
  porch: { lean: -14, tilt: 5, expr: "smile" },
  point: { lean: 10, tilt: 3, expr: "grin" },
  ask: { lean: 8, tilt: -3, expr: "hopeful" },
  wiseUp: { lean: 12, tilt: -4, expr: "smile" },
  nod: { lean: 10, tilt: 0, dip: 16, expr: "half" },
  dismiss: { lean: -16, tilt: -6, expr: "calm" },
  startle: { lean: -18, tilt: -5, expr: "surprised", step: 1, fwd: 1 },
  hope: { lean: 14, tilt: -3, dip: -14, expr: "hopeful", step: 1, fwd: 1 },
  cheer: { lean: 14, tilt: 6, expr: "grin" },
  sweet: { lean: 8, tilt: -5, expr: "sweet" },
  scheme: { lean: 10, tilt: 6, expr: "scheming" },
  pointPhone: { lean: 12, tilt: -4, expr: "grin" },
  laugh: { lean: -8, tilt: -8, dip: -16, expr: "laugh" },
  tilt: { lean: -8, tilt: -10, expr: "smile" },
  basket: { lean: -10, tilt: -8, expr: "smile" },
  carry: { lean: 12, tilt: 3, expr: "smile", step: 1, fwd: 1 },
  show: { lean: -10, tilt: -8, expr: "smile" },
  amused: { lean: -6, tilt: -8, expr: "amused" },
};

/** one person: role + pose + phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs) and the wise-hand raise. */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose | NewPose, phase = 0) => {
  const cfg = ROLES[role];
  const pc = POSE[pose];
  // lean toward the partner for the joined-hands poses; the janda tilts
  // her head in EVERY pose.
  let lean = pc.lean, tilt = pc.tilt;
  if (pose === "wedding" || pose === "cheer") {
    lean = role === "janda" ? -Math.abs(pc.lean) : Math.abs(pc.lean);
    tilt = role === "janda" ? -Math.abs(pc.tilt) : Math.abs(pc.tilt);
  }
  if (role === "janda" && tilt === 0) tilt = -6;
  const step = pc.step ?? (pose === "walk" || pose === "trudge" ? Math.round(phase * 4) % 2 : 0);
  const seated = pose === "fish" || pose === "porch";
  // legs first (behind the torso), then back props, torso, head, arms.
  if (pose === "kneel") legsKneel(p, cfg);
  else if (seated) legsSeated(p, cfg);
  else legs(p, cfg, step, lean, pc.fwd ?? 0);
  if (pose === "carry") rodShoulder(p);
  const sh = torso(p, cfg, lean);
  if (role === "ujangkeju") kdmText(p, lean);
  head(p, cfg, pc.expr, tilt, lean, pc.dip ?? 0);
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
      // sitting on the bank, leaning forward toward the rod, both hands
      // on the rod, rod angled to the water.
      rod(p, 330, 560);
      arm(p, sh.l, [270 + lean, 560], skin, sleeve);
      arm(p, sh.r, [390 + lean, 560], skin, sleeve);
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
      // height, palm out. NOT a wave: the hand sits at the brow, not up
      // beside the head.
      arm(p, sh.r, [430 + lean, 290], skin, sleeve);
      p.line([[430 + lean, 290], [452 + lean, 195]], skin, 14);
      p.line([[452 + lean, 195], [486 + lean, 188]], skin, 12);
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
      p.ell(hand[0], hand[1], 18, 22, skin, 6);
      break;
    }
    case "wiseUp": {
      // S14 "Sabar, Nak": right hand raised palm-out STATIC (no phase),
      // phone in the LEFT hand at the left ear, torso leaning forward.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [430 + lean, 300], skin, sleeve);
      p.line([[430 + lean, 300], [462 + lean, 210]], skin, 18);
      p.ell(462 + lean, 210, 18, 22, skin, 6);
      break;
    }
    case "nod": {
      // S15 "Kamu harus kuat": hand still raised from wiseUp, head bowed
      // mid-nod, eyes half closed, small wise smile, phone at the ear.
      phoneAtEar(p, "left", sh, skin, sleeve, lean);
      arm(p, sh.r, [430 + lean, 300], skin, sleeve);
      p.line([[430 + lean, 300], [462 + lean, 210]], skin, 18);
      p.ell(462 + lean, 210, 18, 22, skin, 6);
      break;
    }
    case "dismiss": {
      // S16 "Bapak lagi sibuk": right hand waving dismissively at
      // shoulder height, palm out; body leaning away; phone lowering in
      // the left hand.
      phone(p, 190 + lean, 420);
      arm(p, sh.l, [180 + lean, 440], skin, sleeve);
      arm(p, sh.r, [440 + lean, 430], skin, sleeve);
      p.line([[440 + lean, 430], [470 + lean, 392]], skin, 18);
      p.ell(472 + lean, 388, 18, 22, skin, 6);
      break;
    }
    case "hangup": {
      // phone lowering from the ear to the chest, face already bored.
      phone(p, 410 + lean, 420);
      arm(p, sh.r, [400 + lean, 440], skin, sleeve);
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
      // hands TUCKED, pocket flaps turned out, shoulders UP (shrug):
      // elbows out, head tilted, sheepish grin.
      p.line([sh.l, [198 + lean, 480], [250 + lean, 600]], sleeve, 20);
      p.dot(250 + lean, 600, 14, skin);
      p.line([sh.r, [402 + lean, 480], [350 + lean, 600]], sleeve, 20);
      p.dot(350 + lean, 600, 14, skin);
      p.poly([[222 + lean, 596], [248 + lean, 596], [235 + lean, 622]], "#E8E0D0", 6);
      p.poly([[352 + lean, 596], [378 + lean, 596], [365 + lean, 622]], "#E8E0D0", 6);
      break;
    }
    case "kneel": {
      // one knee down, right hand out toward the janda.
      arm(p, sh.r, [470 + lean, 430], skin, sleeve);
      p.ell(484 + lean, 424, 22, 10, skin, 6);
      arm(p, sh.l, [200 + lean, 520], skin, sleeve);
      break;
    }
    case "wedding": {
      // joined hands raised together at CHEST height, leaning toward each
      // other, big smiles. The partner's hand meets this one at the edge.
      if (role === "janda") {
        arm(p, sh.l, [120, 470], skin, sleeve);
        p.ell(112, 464, 20, 13, skin, 6);
        arm(p, sh.r, [404, 540], skin, sleeve);
      } else {
        arm(p, sh.r, [480, 470], skin, sleeve);
        p.ell(488, 464, 20, 13, skin, 6);
        arm(p, sh.l, [196, 540], skin, sleeve);
      }
      break;
    }
    case "cheer": {
      // S28: joined hands raised HIGH above the heads together, both
      // leaning in, big grins. The inner hand reaches up toward the
      // partner, the outer hand rises out to the side so no arm crosses
      // the face. Higher than wedding, which is chest height.
      if (role === "janda") {
        arm(p, sh.l, [130, 130], skin, sleeve);
        p.ell(122, 124, 20, 13, skin, 6);
        arm(p, sh.r, [432, 210], skin, sleeve);
      } else {
        arm(p, sh.r, [470, 130], skin, sleeve);
        p.ell(478, 124, 20, 13, skin, 6);
        arm(p, sh.l, [168, 210], skin, sleeve);
      }
      break;
    }
    case "porch": {
      // sitting relaxed on the porch steps, leaning BACK on the hands.
      arm(p, sh.l, [170 + lean, 700], skin, sleeve);
      arm(p, sh.r, [430 + lean, 700], skin, sleeve);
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
      // right arm out to the side, palm up, inviting.
      arm(p, sh.r, [478 + lean, 430], skin, sleeve);
      p.ell(492 + lean, 424, 22, 10, skin, 6);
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
      // S21 Ujangkeju: frozen mid-step, body leaned BACK in surprise,
      // mouth open, eyes wide, right hand raised to the chest.
      arm(p, sh.r, [440 + lean, 470], skin, sleeve);
      arm(p, sh.l, [170 + lean, 500], skin, sleeve);
      break;
    }
    case "hope": {
      // S20: chin up, shoulders up, right hand shading the eyes looking
      // ahead, LEFT hand holding a bucket, leaning forward into the walk.
      arm(p, sh.r, [430 + lean, 290], skin, sleeve);
      p.line([[430 + lean, 290], [452 + lean, 195]], skin, 14);
      p.line([[452 + lean, 195], [486 + lean, 188]], skin, 12);
      arm(p, sh.l, [176, 612], skin, sleeve);
      bucket(p, 176, 640);
      break;
    }
    case "sweet": {
      // S26: phone at the ear, sweet-talk face, LEFT hand behind the back
      // with crossed fingers peeking out at the waist.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [182 + lean, 616], skin, sleeve);
      p.line([[160 + lean, 628], [178 + lean, 646]], skin, 7);
      p.line([[178 + lean, 628], [160 + lean, 646]], skin, 7);
      break;
    }
    case "scheme": {
      // S25: phone at the ear, scheming smirk.
      phoneAtEar(p, "right", sh, skin, sleeve, lean);
      arm(p, sh.l, [196 + lean, 540], skin, sleeve);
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
      // S34: phone held up in the LEFT hand, screen showing the warung
      // photo (gold roof, dark door); RIGHT arm pointing at the phone.
      const prev = p.rot;
      p.rot = [rad(10), 180 + lean, 320];
      phone(p, 180 + lean, 320);
      p.poly([[164 + lean, 316], [196 + lean, 316], [180 + lean, 296]], "#C9A227", 4);
      p.poly([[174 + lean, 316], [186 + lean, 316], [186 + lean, 330], [174 + lean, 330]], "#5A3A28", 3);
      p.rot = prev;
      arm(p, sh.l, [180 + lean, 362], skin, sleeve);
      arm(p, sh.r, [330 + lean, 340], skin, sleeve);
      p.line([[330 + lean, 340], [285 + lean, 318]], skin, 12);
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
      // S22 janda close-up: head tilt, basket in the right hand at the
      // frame edge, soft smile.
      arm(p, sh.r, [440, 620], skin, sleeve);
      basket(p, 440, 650);
      arm(p, sh.l, [170 + lean, 540], skin, sleeve);
      break;
    }
    case "basket": {
      // S21 janda: standing, head tilt, basket in the right hand, slight
      // lean toward Ujangkeju; left hand on the hip so it reads different
      // from tilt.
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
