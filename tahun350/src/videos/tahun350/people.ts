// CHARACTERS for 350 TAHUN: the people of the story, drawn from code.
// Ricks style (wowo 2026-12-07 07:32): big pale heads, thick black ink
// outline, small bodies, thin stickman limbs, minimal faces (two dot eyes,
// a small mouth, eyebrows), mostly still poses with expression and hand
// changes. Design space 600 x 1000, feet at y 975, like bodyFront in
// toon.ts, so a drawing fills ~85 percent of the canvas height and the
// cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries it at
// scale 1. Roles are generic, not portraits of real people: the only
// named figure is Cornelis de Houtman, drawn as a generic 17th-century
// Dutch explorer (tricorn, beard, dark coat), never a likeness.
// Fill colours stay below the BloomEffect luminance threshold 0.55
// (Trulek batch 4 lesson): pale skin and gold are kept muted so nothing
// blooms into a glowing blob.
import { Pen } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const INK = "#241726";
const SKIN_PALE = "#EFD9BE";
const SKIN_WARM = "#C98A5A";
const SKIN_TAN = "#D9A878";
// Batch 1c fix: the white shirts (#F5F2EA) blew out to pure white under
// the bright day sun plus the grade curve, so every character read as a
// glowing white blob. Light cool grey (#CBD0D8) still reads as a light
// shirt but keeps its shading and outline.
const SHIRT_WHITE = "#CBD0D8";
const PANTS_NAVY = "#2E3440";
const COAT_DARK = "#3A2E26";
const COAT_BLACK = "#2E2A33";
const HAT_DARK = "#2A211A";
const SARONG_RED = "#7A3B2E";
const SARONG_BROWN = "#5A3A28";
const GOLD = "#C9A227";
const GOLD_DARK = "#8A6E1A";
const HEADBAND_RED = "#A03028";
const UNIFORM_KHAKI = "#8A7A5A";
const HELMET = "#6E6250";
const EYE = "#141414";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

export type RoleCfg = {
  skin: string; shirt: string; pants: string; hat: "none" | "tricorn" | "wide" | "blangkon" | "crown" | "headband" | "helmet";
  beard: boolean; sash?: string; robe?: string;
};
export const ROLES: Record<CharRole, RoleCfg> = {
  presenter: { skin: SKIN_TAN, shirt: SHIRT_WHITE, pants: PANTS_NAVY, hat: "none", beard: false },
  dehoutman: { skin: SKIN_PALE, shirt: SHIRT_WHITE, pants: COAT_DARK, hat: "tricorn", beard: true },
  trader: { skin: SKIN_WARM, shirt: SHIRT_WHITE, pants: SARONG_RED, hat: "blangkon", beard: false, sash: SARONG_RED },
  merchant: { skin: SKIN_PALE, shirt: SHIRT_WHITE, pants: COAT_BLACK, hat: "wide", beard: false },
  sultan: { skin: SKIN_WARM, shirt: GOLD, pants: SARONG_RED, hat: "crown", beard: false, robe: GOLD },
  fighter: { skin: SKIN_WARM, shirt: SHIRT_WHITE, pants: SARONG_BROWN, hat: "headband", beard: false, sash: HEADBAND_RED },
  official: { skin: SKIN_PALE, shirt: UNIFORM_KHAKI, pants: UNIFORM_KHAKI, hat: "helmet", beard: false },
  crowd: { skin: SKIN_TAN, shirt: SHIRT_WHITE, pants: PANTS_NAVY, hat: "none", beard: false },
};

/** one dark eye with a white glint */
const eye = (p: Pen, x: number, y: number, r = 13) => {
  p.dot(x, y, r, EYE);
  p.dot(x - r * 0.35, y - r * 0.35, Math.round(r * 0.35), "#FFFFFF");
};

/** minimal face: two eyes, eyebrows, small mouth. expr shifts the brows. */
const face = (p: Pen, cx: number, cy: number, expr: "calm" | "raised" | "stern" | "smile") => {
  eye(p, cx - 42, cy - 8);
  eye(p, cx + 42, cy - 8);
  const browY = expr === "raised" ? cy - 52 : expr === "stern" ? cy - 38 : cy - 46;
  p.line([[cx - 66, browY + (expr === "stern" ? 8 : 0)], [cx - 20, browY]], INK, 10);
  p.line([[cx + 20, browY], [cx + 66, browY + (expr === "stern" ? 8 : 0)]], INK, 10);
  if (expr === "smile") p.arc(cx, cy + 34, 26, 14, 10, 170, 5);
  else p.line([[cx - 18, cy + 36], [cx + 18, cy + 36]], INK, 8);
};

/** big pale head with hair/hat. head centre (300, 210), rx 105, ry 125. */
const head = (p: Pen, cfg: RoleCfg, expr: "calm" | "raised" | "stern" | "smile", tilt = 0) => {
  const cx = 300, cy = 210;
  p.ell(cx, cy, 105, 125, cfg.skin, 12);
  // hair: a dark cap on top of the head (all roles have short dark hair).
  p.ell(cx, cy - 78, 100, 55, "#20242A", 8, 180, 360);
  face(p, cx, cy + tilt, expr);
  if (cfg.beard) {
    // short pointed beard under the mouth.
    p.poly([[cx - 52, cy + 52], [cx + 52, cy + 52], [cx + 30, cy + 118], [cx, cy + 132], [cx - 30, cy + 118]], "#3A2E26", 8);
  }
  switch (cfg.hat) {
    case "tricorn":
      // wide three-cornered hat, dark, tilted.
      p.poly([[cx - 130, cy - 62], [cx - 96, cy - 132], [cx, cy - 108], [cx + 96, cy - 132], [cx + 130, cy - 62], [cx + 60, cy - 78], [cx, cy - 70], [cx - 60, cy - 78]], HAT_DARK, 10);
      p.dot(cx, cy - 108, 10, GOLD);
      break;
    case "wide":
      // wide-brim merchant hat.
      p.ell(cx, cy - 96, 128, 26, HAT_DARK, 10);
      p.ell(cx, cy - 118, 62, 42, HAT_DARK, 10);
      break;
    case "blangkon": {
      // Javanese blangkon: a folded cloth cap, dark with a knot.
      p.ell(cx, cy - 92, 104, 44, "#3A2A1E", 10);
      p.dot(cx + 62, cy - 92, 16, "#3A2A1E");
      break;
    }
    case "crown":
      // gold crown with three points.
      p.poly([[cx - 92, cy - 84], [cx - 92, cy - 138], [cx - 46, cy - 104], [cx, cy - 150], [cx + 46, cy - 104], [cx + 92, cy - 138], [cx + 92, cy - 84]], GOLD, 8);
      p.dot(cx, cy - 120, 10, "#A03028");
      p.dot(cx - 46, cy - 108, 8, "#A03028");
      p.dot(cx + 46, cy - 108, 8, "#A03028");
      break;
    case "headband":
      // red headband with a knot at the side.
      p.band([[cx - 100, cy - 88], [cx + 100, cy - 88]], HEADBAND_RED, 26, 6);
      p.poly([[cx + 100, cy - 88], [cx + 128, cy - 52], [cx + 104, cy - 46]], HEADBAND_RED, 6);
      break;
    case "helmet":
      // pith helmet, khaki dome with a brim.
      p.ell(cx, cy - 96, 122, 24, HELMET, 10);
      p.ell(cx, cy - 116, 66, 44, HELMET, 10);
      break;
    default:
      break;
  }
};

/** small torso: shoulders at y 340, waist at y 620. Returns the shoulder points. */
const torso = (p: Pen, cfg: RoleCfg): { l: P2; r: P2 } => {
  const pts: P2[] = [[212, 352], [388, 352], [402, 620], [198, 620]];
  p.poly(pts, cfg.shirt, 12);
  // cel shade: a soft dark crescent on the side away from the light.
  p.shadedFill(pts, cfg.shirt, "#C9C2B2", rad(200), 120);
  if (cfg.robe) {
    // open robe over the shirt, gold edges.
    p.poly([[212, 352], [268, 352], [252, 620], [198, 620]], cfg.robe, 8);
    p.poly([[388, 352], [332, 352], [348, 620], [402, 620]], cfg.robe, 8);
  }
  if (cfg.sash) p.band([[212, 470], [388, 500]], cfg.sash, 34, 6);
  return { l: [212, 360], r: [388, 360] };
};

/** thin stickman legs. step 0..1: 0 = feet together, 1 = full stride. */
const legs = (p: Pen, cfg: RoleCfg, step: number, lean = 0) => {
  const hip: P2 = [300, 620];
  const s = step * 55;
  const lFoot: P2 = [300 - 42 - s, 975];
  const rFoot: P2 = [300 + 42 + s, 975];
  const lKnee: P2 = [lerp(hip[0], lFoot[0], 0.5) + lean, 800];
  const rKnee: P2 = [lerp(hip[0], rFoot[0], 0.5) + lean, 800];
  p.line([hip, lKnee, lFoot], cfg.pants, 20);
  p.line([hip, rKnee, rFoot], cfg.pants, 20);
  // shoes: small dark ellipses at the feet.
  p.ell(lFoot[0], lFoot[1] - 6, 26, 12, "#20242A", 6);
  p.ell(rFoot[0], rFoot[1] - 6, 26, 12, "#20242A", 6);
};

/** one thin arm from a shoulder point to a hand point, with a hand dot. */
const arm = (p: Pen, from: P2, to: P2, skin: string, sleeve: string) => {
  const mid: P2 = [lerp(from[0], to[0], 0.55), lerp(from[1], to[1], 0.55)];
  p.line([from, mid, to], sleeve, 20);
  p.dot(to[0], to[1], 14, skin);
};

/** a book held in both hands, open, at chest height. */
const book = (p: Pen, cx: number, cy: number) => {
  p.poly([[cx - 78, cy - 18], [cx, cy + 6], [cx + 78, cy - 18], [cx + 78, cy + 42], [cx, cy + 66], [cx - 78, cy + 42]], "#F5F2EA", 10);
  p.line([[cx, cy + 6], [cx, cy + 66]], INK, 6);
  p.line([[cx - 56, cy + 12], [cx - 16, cy + 22]], "#8A7A5A", 5);
  p.line([[cx + 16, cy + 22], [cx + 56, cy + 12]], "#8A7A5A", 5);
};

/** a keris (wavy dagger) in the hand. */
const keris = (p: Pen, x: number, y: number, angle: number) => {
  const tip: P2 = [x + 110 * Math.cos(angle), y + 110 * Math.sin(angle)];
  const base: P2 = [x, y];
  p.line([base, [(base[0] + tip[0]) / 2 + 14, (base[1] + tip[1]) / 2 - 10], tip], "#C9C2B2", 14);
  p.dot(x, y, 14, GOLD_DARK);
};

/** a quill in the hand, angled down to the right. */
const quill = (p: Pen, x: number, y: number) => {
  p.line([[x, y], [x + 52, y - 62]], "#F5F2EA", 10);
  p.line([[x + 52, y - 62], [x + 74, y - 84]], INK, 4);
};

/** a small sack of spices, tilted, pouring dots. */
const sack = (p: Pen, x: number, y: number) => {
  p.ell(x, y, 46, 56, "#8A6E3A", 10);
  p.line([[x - 20, y - 52], [x + 20, y - 52]], INK, 8);
  p.dot(x + 8, y + 74, 7, "#6E4A1E");
  p.dot(x + 22, y + 88, 6, "#6E4A1E");
  p.dot(x - 6, y + 92, 6, "#6E4A1E");
};

/** a big "?" beside the head (shot 3 question beat), drawn from shapes.
 *  Batch 1 fix: the glyph was ~15% of its canvas and read as a tiny dot at
 *  the frame edge; it now fills ~30% of the canvas so it reads at 1 m. */
const questionMark = (p: Pen, cx: number, cy: number, s: number) => {
  // A "?" as a 270 degree circular hook (top, left, right, open at the
  // bottom) plus a stem line down to a dot.
  // Batch 1c fix: the old "?" was a full 360 degree arc (a0 -110 to a1
  // 250) drawn as a flat ellipse (rx 88s, ry 30s), so it rendered as a
  // closed ellipse ring + dot, a halo, not a question mark. Now the arc
  // sweeps 135 to 405 degrees (a 270 degree hook, open at the bottom)
  // on a circle, and a stem line runs from the hook end down to the dot.
  p.arc(cx, cy - 60 * s, 80 * s, 80 * s, 135, 405, 28 * s);
  p.line([[cx + 55 * s, cy - 5 * s], [cx + 20 * s, cy + 58 * s]], INK, 24 * s);
  p.dot(cx + 16 * s, cy + 92 * s, 26 * s, INK);
};

/** one person: role + pose + walk phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs) and the raise/point gestures. */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose, phase = 0) => {
  const cfg = ROLES[role];
  const step = pose === "walk" || pose === "advance" ? Math.round(phase * 4) % 2 : 0;
  const lean = pose === "advance" ? 18 : 0;
  const expr = pose === "point" ? "raised" : pose === "ask" ? "smile" : pose === "raise" ? "stern" : "calm";
  // legs first (behind the torso), then torso, then head, then arms.
  legs(p, cfg, step, lean);
  const sh = torso(p, cfg);
  head(p, cfg, expr, pose === "look" ? -14 : 0);
  const skin = cfg.skin, sleeve = cfg.shirt;
  switch (pose) {
    case "point": {
      // right arm rises from the side to straight up with the index finger
      // pointing (phase 0 = down, 1 = up); S09 raises f740-770, S03 holds up.
      const elbow: P2 = [lerp(404, 430, phase), lerp(540, 280, phase)];
      const hand: P2 = [lerp(404, 462, phase), lerp(540, 190, phase)];
      arm(p, sh.r, elbow, skin, sleeve);
      p.line([elbow, hand], skin, 18);
      if (phase > 0.6) p.line([[hand[0], hand[1]], [hand[0], hand[1] - 34]], skin, 10);
      arm(p, sh.l, [190, 520], skin, sleeve);
      break;
    }
    case "look": {
      // both hands hold the book at chest height.
      book(p, 300, 520);
      arm(p, sh.l, [238, 520], skin, sleeve);
      arm(p, sh.r, [362, 520], skin, sleeve);
      break;
    }
    case "ask": {
      // right arm out to the side, palm up, inviting.
      arm(p, sh.r, [478, 430], skin, sleeve);
      p.ell(492, 424, 22, 10, skin, 6);
      arm(p, sh.l, [196, 520], skin, sleeve);
      break;
    }
    case "close": {
      // both arms down-forward, hands together on the book (world.ts).
      arm(p, sh.l, [238, 560], skin, sleeve);
      arm(p, sh.r, [362, 560], skin, sleeve);
      break;
    }
    case "pour": {
      // both arms forward-down, holding the sack over the scales.
      sack(p, 300, 560);
      arm(p, sh.l, [252, 540], skin, sleeve);
      arm(p, sh.r, [348, 540], skin, sleeve);
      break;
    }
    case "sign": {
      // right arm forward with the quill; left arm rests on the desk.
      quill(p, 452, 470);
      arm(p, sh.r, [420, 480], skin, sleeve);
      arm(p, sh.l, [200, 560], skin, sleeve);
      break;
    }
    case "advance": {
      // keris raised in the right hand, left arm pumping.
      keris(p, 470, 300, rad(-35));
      arm(p, sh.r, [440, 330], skin, sleeve);
      arm(p, sh.l, [180, 480], skin, sleeve);
      break;
    }
    case "raise": {
      // both arms up holding the flagpole (world.ts draws the flag).
      arm(p, sh.l, [240, 210], skin, sleeve);
      arm(p, sh.r, [360, 210], skin, sleeve);
      p.line([[240, 210], [360, 210]], INK, 8);
      break;
    }
    case "walk": {
      // arms swing opposite the legs.
      const sw = step === 0 ? 1 : -1;
      arm(p, sh.l, [200 - 14 * sw, 500], skin, sleeve);
      arm(p, sh.r, [400 + 14 * sw, 500], skin, sleeve);
      break;
    }
    default: {
      // stand / idle: arms relaxed at the sides.
      arm(p, sh.l, [196, 540], skin, sleeve);
      arm(p, sh.r, [404, 540], skin, sleeve);
      break;
    }
  }
};

/** the "?" pop for shot 3, drawn on its own canvas by cast.ts. */
export const drawQuestion = (p: Pen, s = 1) => {
  questionMark(p, 300, 300, s);
};
