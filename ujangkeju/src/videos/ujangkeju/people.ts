// CHARACTERS for UJANGKEJU DAN BAJU KDM: the people of the story, drawn from code.
// FIX ROUND BATCH 1e (2026-12-08, wowo order 23:12 WIB "pake desain lama aja"):
// the character renderer is the ACTUAL old cast code as-is. people.ts no longer
// re-implements heads, torsos, legs or faces: every person is one bodyFront() call
// from toon.ts (the local copy of the old engine, diffed 0 lines against Ratu Shima
// for Pen / headBlob / FACE / faceFront, bodyFront core verbatim), with the pose
// mapped to old FrontOpts (mode / expr / tilt / headTilt / lookUp / blink / wave /
// point / openHands / hold / hold2 / prop) and a small post-pass built ONLY from
// old primitives (taper finger fan, p.band rod, p.arc + p.poly bucket/basket, p.poly
// phone). The Ricks look stays for graphics and world only. Design space 600 x 1000,
// feet at y 975, like bodyFront in toon.ts, so a drawing fills ~85 percent of the
// canvas height and the cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries
// it at scale 1. Roles are story characters, never portraits of real people: the
// janda is a generic beautiful village widow (wowo's "goyounjung" is a design cue
// only, never a likeness or a photo).
// Fill colours stay below the BloomEffect luminance threshold 0.55 (Trulek batch 4
// lesson): pale skin and light blue are kept muted so nothing blooms into a glowing blob.
// Acting (fix rounds 1b/2, kept): every pose has lean + weight shift + contrapposto +
// head tilt, hand acting on the stressed word, and an expression change per beat; never
// the same upright default stance twice in a row. Old lean is a ROTATION about the hips
// (tilt in deg, roughly round-3 lean px / 4), not a px translation. `dip` does not exist
// in old code; headTilt (head bowed = nod, head back = chin up) replaces it.
import { Pen, bodyFront, headBlob } from "./toon";
import type { Outfit, Expr as OldExpr, Prop } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const INK = "#241726";
const SKIN_PALE = "#EFD9BE";
const SKIN_WARM = "#C98A5A";
const SKIN_TAN = "#D9A878";
const SHIRT_KDM = "#17181A";
const SHIRT_PLAIN = "#9C906A";
const PANTS_NAVY = "#2E3440";
const KEBAYA_PINK = "#B85A7A";
const KEBAYA_BODICE = "#A84A68";
const SARONG_DARK = "#3A2A33";
const SHIRT_CHECK = "#8A6E3A";
const SARONG_BROWN = "#5A3A28";
const CAP_BROWN = "#5A4630";
const HAIR_DARK = "#1E1A24";
const HAIR_SHORT = "#20242A";
const GOLD = "#C9A227";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

/** tapered stroke, thick end at a: brows, fingers (toon.ts line 458, NOT exported,
 *  so people.ts keeps its own identical copy). */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

/** bodyFront geometry, replicated exactly (same formulas, same constants), so every
 *  post-pass coordinate lands on the body bodyFront actually drew: headBlob, torsoBot
 *  (with the march/stroll bob), chin, hc, crown, hipY, torso blob T, shoulders, hang
 *  hands (with the walk-swing fwd shift), wave/point/openHands hand points. Verified
 *  numerically for seeds 11/23/37 (fix1e_workerA.md section 1d). */
type Geom = {
  W: number; HH: number; u: number; torsoBot: number; chin: number; hc: number; crown: number; hipY: number;
  Ta: number; Tb: number; tcx: number; tcy: number;
  sh: (side: number) => P2; hangHand: (side: number) => P2;
  waveHand: (wave?: number) => P2; pointHand: (point?: number) => P2; openHand: (side: number, k?: number) => P2;
};
const geom = (seed: number, mode: "march" | "stroll" | "stand" | "sit" | "kneel", phase: number, facing = 0): Geom => {
  const H = headBlob(seed, 118, facing);
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975;
  const tall = (1 + 1.1 + 1.4) * HH;
  const bob = (mode === "march" ? 0.025 : mode === "stroll" ? 0.015 : 0) * tall * Math.cos(2 * 2 * Math.PI * phase);
  const torsoBot = (mode === "sit" ? sole - 0.2 * HH : sole - 1.4 * HH) + bob;
  const chin = torsoBot - 1.1 * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const Ta = ((0.8 / 2) * W) / 1.06, Tb = 0.5 * (torsoBot - (chin - 0.25 * HH));
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - Tb;
  const sw = mode === "march" || mode === "stroll" ? Math.sin(2 * Math.PI * phase) : 0;
  const sh = (side: number): P2 => [tcx + side * 0.85 * Ta, chin + 0.12 * HH];
  const hangHand = (side: number): P2 => {
    const ex = tcx + side * (1.12 * Ta + 4 * u);
    const fwd = side === 1 ? sw : -sw;
    return [ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd), chin + 1.04 * HH - Math.abs(fwd) * 9 * u];
  };
  const waveHand = (wave = 1): P2 => {
    const S = sh(1);
    return [tcx + 1.18 * Ta + 16 * u + 12 * u * wave, S[1] - 0.85 * HH];
  };
  const pointHand = (point = 1): P2 => {
    const S = sh(1);
    return [tcx + 1.3 * Ta + 38 * u * point, S[1] - 0.5 * HH];
  };
  const openHand = (side: number, k = 1): P2 => {
    const S = sh(side);
    return [tcx + side * (1.4 * Ta + 20 * u * k), S[1] - 0.28 * HH * k];
  };
  return { W, HH, u, torsoBot, chin, hc, crown, hipY, Ta, Tb, tcx, tcy, sh, hangHand, waveHand, pointHand, openHand };
};

export type RoleCfg = { outfit: Outfit; seed: number };
export const ROLES: Record<CharRole | "ujangkejuPlain", RoleCfg> = {
  // Ujangkeju: BLACK long-sleeve KDM shirt (wowo lock 2026-12-09, reference video
  // verified: black shirt, big orange "KDM", white "SILIWANGI", white sitting
  // tiger with orange stripes, all drawn by toon.ts chestKdm clipped to the
  // torso blob), dark navy pants, bare feet (boots in skin colour), short dark
  // hair (old `hair` hat). Worn from S06 onward only.
  ujangkeju: {
    outfit: { jacket: SHIRT_KDM, pants: PANTS_NAVY, boots: SKIN_TAN, skin: SKIN_TAN, hat: "hair", hair: HAIR_SHORT,
      noButtons: true, chestKdm: true },
    seed: 11,
  },
  // Ujangkeju before he buys the shirt: the SAME person (seed 11), plain
  // olive-khaki shirt, no text, no tiger. Worker C wires story.ts cases 1, 3,
  // 4, 5 to this role and adds "ujangkejuPlain" to the CharRole type; cases 6
  // onward keep "ujangkeju". S02 is phone-only (no character slot).
  ujangkejuPlain: {
    outfit: { jacket: SHIRT_PLAIN, pants: PANTS_NAVY, boots: SKIN_TAN, skin: SKIN_TAN, hat: "hair", hair: HAIR_SHORT,
      noButtons: true },
    seed: 11,
  },
  // Janda: pink kebaya as the old bell dress (hem sole-0.55*HH) with a darker bodice
  // blob, dark sarong, pale cream skin, long dark hair (old `hair` crown cap + framing
  // strand strips drawn post-pass). Gold earring dots.
  janda: {
    outfit: { jacket: KEBAYA_BODICE, dress: KEBAYA_PINK, pants: SARONG_DARK, boots: SKIN_PALE, skin: SKIN_PALE,
      hat: "hair", hair: HAIR_DARK },
    seed: 23,
  },
  // Tetangga: brown cap (old `cap` hat), checkered shirt (checks grid clipped to the
  // torso blob), brown sarong, warm skin, bare feet.
  tetangga: {
    outfit: { jacket: SHIRT_CHECK, pants: SARONG_BROWN, boots: SKIN_WARM, skin: SKIN_WARM, hat: "cap",
      cap: CAP_BROWN, hair: HAIR_DARK, checks: true, noButtons: true },
    seed: 37,
  },
};

/** pose-expression names (story.ts CharPose acting) mapped to old FACE entries.
 *  calm->neutral, stern->stern, smile->smile_closed, grumpy->stern, sweet->smile_closed,
 *  scheming->sceptic, sheepish->sceptic, peek->sceptic, grin/biggrin->grin (open D with a
 *  teeth band, never a red oval), laugh->laugh, half->neutral, amused->smile_closed,
 *  sad->sad, bored->bored, shout->shout, hopeful->hopeful (+lookUp 1), listen->listen
 *  (+lookUp 1), surprised->shock. */
type PoseExpr = "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy" | "surprised" | "half" | "grin" | "sheepish" | "sweet" | "scheming" | "laugh" | "hopeful" | "amused" | "bored" | "biggrin" | "listen";
const EXPR: Record<PoseExpr, { expr: OldExpr; lookUp?: number }> = {
  calm: { expr: "neutral" }, raised: { expr: "sceptic" }, stern: { expr: "stern" },
  smile: { expr: "smile_closed" }, sad: { expr: "sad" }, shout: { expr: "shout" },
  grumpy: { expr: "stern" }, surprised: { expr: "shock" }, half: { expr: "neutral" },
  grin: { expr: "grin" }, sheepish: { expr: "sceptic" }, sweet: { expr: "smile_closed" },
  scheming: { expr: "sceptic" }, laugh: { expr: "laugh" }, hopeful: { expr: "hopeful", lookUp: 1 },
  amused: { expr: "smile_closed" }, bored: { expr: "bored" }, biggrin: { expr: "grin" },
  listen: { expr: "listen", lookUp: 1 },
};

/** open palm: the Ratu Shima finger fan (shot 34), rebuilt for render scale
 *  (batch 1f). DIAGNOSIS of the 1e failure: the old fan drew 3 INK taper strokes
 *  20u long from the hand centre, but the hand dot itself has radius 13u, so
 *  only ~7u of each stroke showed past the dot: a dark ink ball with black
 *  spikes, reading as a pom-pom on the head at close-up scale. The new fan
 *  draws a SKIN palm ellipse over the dot (13u x 11u, ink rim 2.5u) and 4
 *  separated fingers, each an INK under-stroke with a skin over-stroke, from
 *  8u out to 26u, so ~13u of finger shows past the palm and each finger reads
 *  as a finger. side 1 fans right, -1 fans left (S20 shading hand). skin is
 *  the role skin: SKIN_TAN for Ujangkeju, SKIN_PALE for the janda, SKIN_WARM
 *  for the tetangga (passed at the call site). */
const fan = (p: Pen, hand: P2, side: number, u: number, skin: string = SKIN_TAN) => {
  p.ell(hand[0], hand[1], 13 * u, 11 * u, skin, 2.5 * u);
  for (const [dx, dy] of [[0.55, -0.85], [0.9, -0.45], [1.0, 0.05], [0.45, -0.95]] as const) {
    const base: P2 = [hand[0] + side * dx * 8 * u, hand[1] + dy * 8 * u];
    const tip: P2 = [hand[0] + side * dx * 26 * u, hand[1] + dy * 26 * u];
    taper(p, base, tip, 5 * u, 3.2 * u, INK);
    taper(p, base, tip, 3.6 * u, 2.2 * u, skin);
  }
};

/** a phone in the hand: dark rounded rectangle with a light screen. */
const phone = (p: Pen, x: number, y: number, w = 54, h = 96) => {
  p.poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#20242A", 8);
  p.poly([[x - w / 2 + 6, y - h / 2 + 6], [x + w / 2 - 6, y - h / 2 + 6], [x + w / 2 - 6, y + h / 2 - 6], [x - w / 2 + 6, y + h / 2 - 6]], "#2E4A3A", 4);
};

/** text that follows the current Pen.rot (the phone is tilted in the foto/show/
 *  pointPhone poses); falls back to plain fillText when unrotated. */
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

/** the warung photo on the S34 phone screen, drawn from code (same palette and
 *  elements as the S30 warungPhotoTex in world.ts, recomposed for the 58 x 112 phone
 *  screen: two-line gold WARUNG/KOPI title, lamps, shelves with cups, glass counter).
 *  Drawn here, not imported from world.ts, because world -> cast -> people -> world
 *  would be an import cycle. Screen rect is (x - 29, y - 56, 58, 112); drawn with Pen
 *  primitives so it follows p.rot with the phone. */
const warungThumb = (p: Pen, x: number, y: number) => {
  p.poly([[x - 29, y - 56], [x + 29, y - 56], [x + 29, y + 56], [x - 29, y + 56]], "#2E1F16", 0);
  rotText(p, "WARUNG", x, y - 40, "800 12px Poppins, sans-serif", "#FFD878");
  rotText(p, "KOPI", x, y - 24, "800 12px Poppins, sans-serif", "#FFD878");
  for (const dx of [-18, 0, 18]) {
    p.ell(x + dx, y - 8, 4, 4, "#FFD878", 0);
  }
  p.stroke([[x - 24, y + 6], [x + 24, y + 6]], 3, "#5A4228");
  p.stroke([[x - 24, y + 20], [x + 24, y + 20]], 3, "#5A4228");
  const cupCols = ["#C96A3A", "#4E7A3A", "#3A6A9A", "#C9A227"];
  for (let i = 0; i < 4; i++) {
    p.poly([[x - 22 + i * 12, y - 2], [x - 12 + i * 12, y - 2], [x - 12 + i * 12, y + 6], [x - 22 + i * 12, y + 6]], cupCols[i], 0);
    p.poly([[x - 22 + i * 12, y + 12], [x - 12 + i * 12, y + 12], [x - 12 + i * 12, y + 20], [x - 22 + i * 12, y + 20]], cupCols[(i + 1) % 4], 0);
  }
  p.poly([[x - 24, y + 30], [x + 24, y + 30], [x + 24, y + 50], [x - 24, y + 50]], "#9AB8C8", 0);
  p.poly([[x - 18, y + 34], [x - 8, y + 34], [x - 8, y + 48], [x - 18, y + 48]], "#C96A3A", 0);
  p.poly([[x + 8, y + 36], [x + 16, y + 36], [x + 16, y + 48], [x + 8, y + 48]], "#4E7A3A", 0);
};

/** the old bucket pattern (toon.ts bodyFront front-arm pass), drawn at a hang hand
 *  when the bucket hangs from the LEFT hand (old prop bucket is right-hand only):
 *  handle arc over the hand, water glint on top, ink dot grip. */
const bucketAt = (p: Pen, x: number, y: number, u: number) => {
  p.arc(x, y + 4 * u, 16 * u, 9 * u, 180, 360, 2.5 * u);
  p.poly([[x - 17 * u, y + 4 * u], [x + 17 * u, y + 4 * u], [x + 13 * u, y + 36 * u], [x - 13 * u, y + 36 * u]], "#5A7A8C", 2.5 * u);
  p.ell(x, y + 5 * u, 16 * u, 4 * u, "#7FB2C9", 2 * u);
  p.dot(x, y, 5.5 * u);
};

/** the old basket pattern (toon.ts bodyFront front-arm pass), drawn at a hand when the
 *  basket does not hang from the right-hand prop (S22 raised to chest height, S24 left
 *  hand): handle arc over the hand, weave bands, ink dot grip. */
const basketAt = (p: Pen, x: number, y: number, u: number) => {
  p.arc(x, y + 4 * u, 16 * u, 9 * u, 180, 360, 2.5 * u);
  p.poly([[x - 17 * u, y + 4 * u], [x + 17 * u, y + 4 * u], [x + 13 * u, y + 34 * u], [x - 13 * u, y + 34 * u]], "#A8763E", 2.5 * u);
  p.stroke([[x - 16 * u, y + 14 * u], [x + 16 * u, y + 14 * u]], 2 * u, "#7A5426");
  p.stroke([[x - 15 * u, y + 24 * u], [x + 15 * u, y + 24 * u]], 2 * u, "#7A5426");
  p.ell(x, y + 5 * u, 15 * u, 4 * u, "#C89A5A", 2 * u);
  p.dot(x, y, 5.5 * u);
};

/** fishing rod carried over the shoulder: drawn BEFORE the body (pre-pass) so the
 *  middle hides behind the torso and only the ends show. Line (150, 640)-(540, 220):
 *  at x 390 it is y 382, just above the right shoulder (376, 440), so the grip hand
 *  at (420, 349) sits ON the visible segment. p.band, the old rifle pattern. */
const rodShoulder = (p: Pen, u: number) => {
  p.band([[150, 640], [540, 220]], "#5A4630", 2.5 * u, 1.2 * u, "round");
};

/** janda long hair: the old `hair` hat draws only the crown cap, so the length comes
 *  from two narrow framing strand strips beside the face (NOT a solid hood mass) plus
 *  gold earring dots. Drawn after bodyFront, before the pose post-pass, so a raised
 *  basket (S22) reads in front of the hair. Strand x follows the head edge (top offset
 *  100, bottom offset 108) and y runs crown to mid-torso, from geom so it adapts to
 *  standing (hc 290) and sitting (hc 564).
 *  Batch 1f: TWO fixes. (1) THINNER strips: 10u wide with a 2.5u rim (was 14u + 5u
 *  rim, ~24u visual), the S21 thin-strip treatment, so they still read as hair
 *  framing at close-up scale instead of thick black bars. (2) The strands ROTATE
 *  WITH THE HEAD: bodyFront draws the head under p.rot = [headAngle, 300, chin,
 *  chin-translation], but the old post-pass drew the strands in unrotated design
 *  space, so a tilted head slid UNDER the static strand (S22: headTilt -14 moves
 *  the left eye to about x 201, exactly under the left strand at 192-214, so the
 *  strand read as a bar through the face). drawPerson passes the exact head
 *  transform (same angle, centre, translation as bodyFront) and the strands +
 *  earrings are drawn under it, so they keep their design-space place relative
 *  to the face in every pose. p.rot is restored to null before returning. */
const jandaHair = (p: Pen, g: Geom, headRot: number[] | null) => {
  const topY = g.hc - 45, botY = g.chin + 0.75 * g.HH;
  const prev = p.rot;
  if (headRot) p.rot = headRot;
  p.poly([[198, topY], [194, botY], [204, botY], [208, topY]], HAIR_DARK, 2.5);
  p.poly([[402, topY], [396, botY], [406, botY], [392, topY]], HAIR_DARK, 2.5);
  p.dot(188, g.hc + 45, 5, GOLD);
  p.dot(412, g.hc + 45, 5, GOLD);
  p.rot = prev;
};

type Hold = { side: -1 | 1; at: [number, number] };
type PoseDef = {
  mode: "march" | "stroll" | "stand" | "sit" | "kneel";
  expr: PoseExpr; tilt?: number; headTilt?: number; blink?: boolean | number; facing?: -1 | 0 | 1;
  wave?: number; point?: number; openHands?: number; prop?: Prop;
  hold?: (g: Geom, role: CharRole, phase: number) => Hold | undefined;
  hold2?: (g: Geom, role: CharRole, phase: number) => Hold | undefined;
  pre?: (p: Pen, g: Geom) => void;
  post?: (p: Pen, g: Geom, role: CharRole, phase: number) => void;
};
const H1 = (x: number, y: number): Hold => ({ side: 1, at: [x, y] });
const HL = (x: number, y: number): Hold => ({ side: -1, at: [x, y] });
// phone to an ear: phone centre at the head edge (300 + 112, hc), hand at the phone's
// bottom edge (hc + 48). The hand target is absolute; bodyFront's unrot lands it exactly.
const earR = (g: Geom): Hold => ({ side: 1, at: [412, g.hc + 48] });
const earL = (g: Geom): Hold => ({ side: -1, at: [188, g.hc + 48] });
const phoneEarR = (p: Pen, g: Geom) => phone(p, 412, g.hc);
const phoneEarL = (p: Pen, g: Geom) => phone(p, 188, g.hc);
// S03 true close-up only (fix round 1e coordinator addendum): the phone at the
// right ear (412, hc) sits entirely off-frame at the 1e close-up (centre 117.6%,
// left edge 106.7%). The close-up phone is tucked against the ear/jaw instead:
// centre (370, hc + 30), hand at its bottom edge (370, hc + 78). It spans design
// x 343-397, clear of the right eye (about 331) and the mouth, and reads about
// half in frame at the right edge (left edge about 90%, centre about 101%).
const earRClose = (g: Geom): Hold => ({ side: 1, at: [370, g.hc + 78] });
const phoneEarRClose = (p: Pen, g: Geom) => phone(p, 370, g.hc + 30);
const hipL = (): Hold => ({ side: -1, at: [235, 600] }); // free hand ON the hip, elbow out
const bucketL = (p: Pen, g: Geom) => { const [x, y] = g.hangHand(-1); bucketAt(p, x, y, g.u); };

/** per-pose acting. tilt deg (old lean is a rotation about the hips, roughly round-3
 *  lean px / 4); headTilt deg (head bowed = nod, head back = chin up). All coordinates
 *  are design units, verified against geom() (fix1e_workerA.md section 1d). Shared
 *  poses (wedding / cheer / porch / basket / tilt) flip tilt per role in drawPerson:
 *  the couple leans toward each other for the joined hands, away for the porch lean-back.
 *  Joined hands meet at one world point (scale-corrected): S23 wedding UJ (488, 400) /
 *  janda (112, 400) -> world (0.81, 1.24); S28 cheer UJ (488, 120) / janda (112, 75) ->
 *  world (0.81, 1.85). Round-3 janda hands sat 9 cm low (the 1d S28 defect). */
const POSE: Record<CharPose, PoseDef> = {
  // S01 hook, ngambek close-up: arms crossed LOW over the chest (y 570), hands are
  // ink dots (the old look), stern brows + frown. S01 wears the PLAIN shirt
  // (ujangkejuPlain, no chest art), so nothing sits above the crossed arms.
  ngambek: { mode: "stand", expr: "grumpy", tilt: -10, hold: () => H1(240, 570), hold2: () => HL(360, 570) },
  // phone to the right ear, left hand on the hip (unused pose; same staging as phoneHip).
  phone: { mode: "stand", expr: "calm", tilt: -8, hold: (g) => earR(g), hold2: () => hipL(), post: (p, g) => phoneEarR(p, g) },
  // S03 calls his wife: phone at the RIGHT ear, LEFT hand on the hip, stern. Reads
  // different from S12 (left ear, lean back, hand on chest) and S04 (left ear, point).
  // Close-up phone (earRClose/phoneEarRClose): tucked against the ear/jaw so it reads
  // at the right frame edge in the true close-up; the standard ear phone (412, hc)
  // sits entirely off-frame there (centre 117.6%).
  phoneHip: { mode: "stand", expr: "stern", tilt: -10, hold: (g) => earRClose(g), hold2: () => hipL(), post: (p, g) => phoneEarRClose(p, g) },
  // S12 "Jemput aku dong": phone at the LEFT ear, RIGHT hand FLAT open palm on the
  // chest (hold + old finger fan), listening wide eyes (listen + lookUp 1), lean back.
  phoneListen: { mode: "stand", expr: "listen", tilt: -8, hold: (g) => earL(g), hold2: () => H1(370, 440),
    post: (p, g) => { phoneEarL(p, g); fan(p, [370, 440], 1, g.u); } },
  // S04 "Transfer sekarang!": phone at the LEFT ear, RIGHT finger jabbing up (old point
  // + pointing finger), shout face (stern brows + O mouth).
  shout: { mode: "stand", expr: "shout", tilt: 8, hold: (g) => earL(g), point: 1, post: (p, g) => phoneEarL(p, g) },
  // walk (unused by charSlots): old march legs, arms swing via the hang.
  walk: { mode: "march", expr: "calm", tilt: 7 },
  // S06 pede in the KDM shirt: chest out (lean back), big grin, BOTH hands hooked at
  // the upper chest (y 540, below the KDM text at y 470, so no hand covers the text).
  // The hands are ink dots, NOT drawn thumbs: the 1d defect was two balls covering the
  // M of KDM; the old look is the dot, moved clear of the text.
  proud: { mode: "stand", expr: "biggrin", tilt: -7, hold: () => HL(250, 540), hold2: () => H1(350, 540) },
  // S07 no bite: sitting on the bank, leaning FORWARD toward the rod, BOTH hands ON the
  // rod (hold targets on the rod line (250, 900)-(460, 660): grips (330, 809) and
  // (400, 729)), rod drawn post-pass over the torso, hands re-dotted over the rod so
  // they read as GRIPS. Flat BORED stare.
  fish: { mode: "sit", expr: "bored", tilt: 10, hold: () => HL(330, 809), hold2: () => H1(400, 729),
    post: (p, g) => {
      p.band([[250, 900], [460, 660]], "#5A4630", 2.5 * g.u, 1.2 * g.u, "round");
      p.stroke([[460, 660], [485, 800]], 1.2 * g.u, INK);
      p.dot(330, 809, 13 * g.u); p.dot(400, 729, 13 * g.u);
    } },
  // tap (unused by charSlots): head down, both hands holding the phone at chest height.
  tap: { mode: "stand", expr: "calm", tilt: 8, headTilt: 12, hold: () => HL(250, 520), hold2: () => H1(350, 520),
    post: (p) => phone(p, 300, 520) },
  // S09 tetangga peeks: leaning in, right hand shading the eyes at brow height (hold +
  // fan), one eyebrow raised (sceptic), head tilted toward the phone.
  peek: { mode: "stand", expr: "scheming", tilt: 9, hold: () => H1(460, 270),
    post: (p, g) => fan(p, [460, 270], 1, g.u, SKIN_WARM) },
  // S13 puts on the wise voice: right hand rises palm-out with the wise voice (phase 0
  // = down at the waist (405, 560), 1 = up beside the head (460, 250); cast.ts
  // quantizes the rise to 8 pool drawings); phone stays in the LEFT hand at the left
  // ear, he is still on the call. The fan rides the hand at every step. FACE:
  // smile_closed (happy-arc eyes + small smile, brows now visible via the
  // batch-1f smile_closed browDrop 8), distinct from S14 hopeful and S15 half.
  wise: { mode: "stand", expr: "smile", tilt: -8,
    hold: (g, role, phase) => H1(lerp(405, 460, phase), lerp(560, 250, phase)), hold2: (g) => earL(g),
    post: (p, g, role, phase) => { phoneEarL(p, g); fan(p, [lerp(405, 460, phase), lerp(560, 250, phase)], 1, g.u); } },
  // S14 "Sabar, Nak": right hand raised HIGH palm-out STATIC, phone in the LEFT hand at
  // the left ear, torso leaning FORWARD, head level. Hand HIGHER than S15, lower than
  // nothing: S13 rises, S14 holds high, S15 drops to the chest. FACE (batch 1f):
  // hopeful, not the same smile_closed as S13/S15: open dot eyes looking up +
  // wide smile + raised brows, earnest reassurance, distinct from S13's happy-arc
  // eyes + small smile and S15's slit eyes + flat mouth.
  wiseUp: { mode: "stand", expr: "hopeful", tilt: 9, hold: () => H1(460, 250), hold2: (g) => earL(g),
    post: (p, g) => { phoneEarL(p, g); fan(p, [460, 250], 1, g.u); } },
  // S15 "Kamu harus kuat": hand LOWER than S14 (mid chest, not raised high), head bowed
  // deep (headTilt +15, chin tucked), eyes half closed (blink 1 -> slit), small wise
  // smile, phone at the ear. FACE (batch 1f): half (neutral) with the blink slit,
  // not smile_closed: slit eyes + flat solemn mouth, distinct from S13's smile
  // and S14's hopeful wide smile. The bowed head + slit eyes + flat mouth read
  // as serious resolve for "kamu harus kuat".
  nod: { mode: "stand", expr: "half", tilt: -7, headTilt: 15, blink: 1, hold: () => H1(450, 500), hold2: (g) => earL(g),
    post: (p, g) => { phoneEarL(p, g); fan(p, [450, 500], 1, g.u); } },
  // S16 "Bapak lagi sibuk": NO mirror (the KDM text must never mirror). 3/4 profile
  // facing the rod (facing 1), right arm swung OUT in a dismissive wave (old wave +
  // fan, fingers up-right, hand at the geom waveHand), head tilted AWAY from the phone,
  // mouth a flat busy line (neutral, NOT surprised). Phone lowering in the left hand.
  dismiss: { mode: "stand", expr: "calm", tilt: -8, facing: 1, wave: 1, hold2: () => HL(185, 540),
    post: (p, g) => { phone(p, 175, 490); fan(p, g.waveHand(1), 1, g.u); } },
  // S17 hangs up: phone lowered BEHIND the thigh (hand at the phone's bottom edge),
  // face bored (flat mouth, slit eyes), SLOUCHED (tilt +12, headTilt +14, torso bent,
  // arms loose: the left arm just hangs). Shoulders cannot drop in old code; the
  // slouch reads via the bent torso + bowed head + bored face.
  hangup: { mode: "stand", expr: "bored", tilt: 12, headTilt: 14, hold: () => H1(420, 820),
    post: (p) => phone(p, 420, 772) },
  // S18 walks home empty-handed: trudges (old stroll legs, phase from walkPhase), rod
  // over the shoulder (pre-pass, grip hand ON it), empty bucket in the left hand,
  // shoulders down (tilt +10), sad face, head bowed.
  trudge: { mode: "stroll", expr: "sad", tilt: 10, headTilt: 12, hold: () => H1(420, 349),
    pre: (p, g) => rodShoulder(p, g.u), post: (p, g) => bucketL(p, g) },
  // stand (S25 janda behind him): arms relaxed at the sides, slight lean.
  stand: { mode: "stand", expr: "smile", tilt: -7 },
  // smile (unused by charSlots): idle smile.
  smile: { mode: "stand", expr: "smile", tilt: -7 },
  // S23 approaches: one knee down, one up (old kneel legs), right hand out toward the
  // janda, OPEN palm (hold + fan), GRIN mouth (open D with teeth band, not a red oval).
  // The hand reaches to (484, 400), meeting her wedding hand at world (0.81, 1.24).
  kneel: { mode: "kneel", expr: "grin", tilt: 8, hold: () => H1(484, 400),
    post: (p, g) => fan(p, [484, 400], 1, g.u) },
  // S23 second half / wedding: both stand, joined hands at shoulder height, leaning
  // toward each other, wide grins. The hands MEET at one world point (see the header
  // comment); the fan reads as an open palm at the join.
  wedding: { mode: "stand", expr: "biggrin", tilt: 8,
    hold: (g, role) => (role === "janda" ? HL(112, 400) : H1(488, 400)),
    post: (p, g, role) => fan(p, role === "janda" ? [112, 400] : [488, 400], role === "janda" ? -1 : 1, g.u, role === "janda" ? SKIN_PALE : SKIN_TAN) },
  // S24 no capital: hands TUCKED at the waist (hold + hold2 to the pockets), pocket
  // linings BIG and white (large visible triangles at the waist), shrug reads via the
  // tucked arms + linings + sheepish (sceptic) face; the old code has no shoulder raise.
  pockets: { mode: "stand", expr: "sheepish", tilt: -8, hold: () => HL(250, 600), hold2: () => H1(350, 600),
    post: (p) => {
      p.poly([[208, 588], [262, 588], [235, 648]], "#FFFFFF", 6);
      p.poly([[338, 588], [392, 588], [365, 648]], "#FFFFFF", 6);
    } },
  // S29 photographs the house: phone aimed UP at the house (rotated -35 deg, centre
  // (300, 419): top edge just below the mouth at y 348, chin covered as if holding the
  // phone up to take the photo), one hand supporting it from below at (310, 470), the
  // other hand on its side at (350, 440); calm focused face (neutral, lidded eyes),
  // NOT startled. The shutter flash is worker B's.
  foto: { mode: "stand", expr: "calm", tilt: 7, hold: () => HL(310, 470), hold2: () => H1(350, 440),
    post: (p) => {
      const prev = p.rot;
      p.rot = [rad(-35), 300, 419];
      phone(p, 300, 419, 60, 104);
      p.rot = prev;
    } },
  // S32 slow living: sitting relaxed on the porch steps, leaning BACK on the hands
  // EXTENDED to the steps (hands at (140, 920) and (460, 920), out wide of the hips, so
  // the arms read as propping the lean, not hanging straight down), old 15u arms,
  // heads tilted toward each other, warm relaxed smiles.
  porch: { mode: "sit", expr: "smile", tilt: -10, headTilt: 14,
    hold: () => HL(140, 920), hold2: () => H1(460, 920) },
  // point (unused by charSlots): right arm out pointing (old point + pointing finger).
  point: { mode: "stand", expr: "biggrin", tilt: 8, point: 1 },
  // ask (unused by charSlots): both arms spread, open palms (old openHands + fans).
  ask: { mode: "stand", expr: "smile", tilt: -7, openHands: 1 },
  // S21 startle: frozen mid-step (march phase 0.25 from cast.ts), body leaned BACK,
  // mouth open (shock: white eyes + O mouth), right hand FLAT on the chest (hold + fan).
  startle: { mode: "march", expr: "surprised", tilt: -10, hold: () => H1(430, 462),
    post: (p, g) => fan(p, [430, 462], 1, g.u) },
  // S20 luck turns: chin up (headTilt -8), brows up and VISIBLE (hopeful + lookUp 1
  // with browDrop 18, so the brows sit on skin above the hairline), right hand FLAT
  // above the brow palm down shading the eyes (hold + fan with fingers up-LEFT across
  // the brow, forearm ends at the palm centre via the hold arm), bucket in the left hand.
  hope: { mode: "march", expr: "hopeful", tilt: 7, headTilt: -8, hold: () => H1(472, 240),
    pre: (p, g) => rodShoulder(p, g.u), post: (p, g) => { fan(p, [472, 240], -1, g.u); bucketL(p, g); } },
  // S28 marries the widow instead: joined hands raised HIGH above the heads and
  // actually TOUCHING at one world point (0.81, 1.85), bigger smiles (grin), lean in,
  // heads tilted together. Higher than wedding (y 120/75 vs 400).
  cheer: { mode: "stand", expr: "biggrin", tilt: 8, headTilt: 14,
    hold: (g, role) => (role === "janda" ? HL(112, 75) : H1(488, 120)),
    post: (p, g, role) => fan(p, role === "janda" ? [112, 75] : [488, 120], role === "janda" ? -1 : 1, g.u, role === "janda" ? SKIN_PALE : SKIN_TAN) },
  // S26 "Buka warung kopi": phone at the ear, sweet-talk face, LEFT hand behind the
  // back with crossed fingers VISIBLE at design x about 120, clear of the torso edge
  // (torso edge is x about 205), with only a short sleeve stub crossing to it so the
  // hand reads as behind the back, not hanging at the side.
  sweet: { mode: "stand", expr: "sweet", tilt: -7, hold: (g) => earR(g),
    post: (p, g) => {
      phoneEarR(p, g);
      p.stroke([[205, 610], [148, 622]], 30, SHIRT_KDM);
      p.stroke([[122, 614], [140, 636]], 7, SKIN_TAN);
      p.stroke([[140, 614], [122, 636]], 7, SKIN_TAN);
    } },
  // S25 calls his wife in Hong Kong: phone at the ear, scheming smirk (sceptic: one
  // brow raised, half smirk), free hand ON THE HIP with a bent elbow out (hold2 to the
  // hip point; the reachArm elbow sticks out), torso leaning forward.
  scheme: { mode: "stand", expr: "scheming", tilt: 8, hold: (g) => earR(g), hold2: () => hipL(),
    post: (p, g) => phoneEarR(p, g) },
  // S34 punchline: phone BIGGER (70 x 124) raised to shoulder height in the LEFT hand,
  // screen showing the warung photo (gold WARUNG KOPI title, lamps, shelves, counter)
  // facing camera; RIGHT arm extended with the old pointing finger (point 1, up-right
  // toward the house); wide grin, head tilted.
  pointPhone: { mode: "stand", expr: "biggrin", tilt: 8, hold: () => HL(190, 472), point: 1,
    post: (p) => {
      const prev = p.rot;
      p.rot = [rad(10), 190, 420];
      phone(p, 190, 420, 70, 124);
      warungThumb(p, 190, 420);
      p.rot = prev;
    } },
  // S34 janda laughs: head tilted back (headTilt -14), laughing open mouth (old laugh:
  // open D + tongue), one hand to the belly. NO basket: the 1d basket in her hand was
  // unexplained, so it is gone (basket stays in S21/S22/S24 only).
  laugh: { mode: "stand", expr: "laugh", tilt: -8, headTilt: -14, hold: () => HL(290, 560) },
  // S22 widow close-up: head tilt, basket RAISED to chest height so it is fully in
  // frame (hand gripping the handle at (400, 450), basket body 454-484, world y about
  // 1.04 m, inside the close-up frame), other hand raised slightly toward her chest,
  // soft smile (smile_closed, not the same serene smile as S21).
  tilt: { mode: "stand", expr: "smile", tilt: -7, headTilt: -14, hold: () => H1(400, 450), hold2: () => HL(240, 500),
    post: (p, g) => basketAt(p, 400, 450, g.u) },
  // S21 janda by the fence: standing, head tilt, basket in the right hand (old prop
  // basket: handle arc + weave, hanging from the hang hand), left hand on the hip,
  // slight lean TOWARD Ujangkeju (negative, she is on the right).
  basket: { mode: "stand", expr: "smile", tilt: -7, prop: "basket", hold2: () => hipL() },
  // S05 walks to the river: walk-cycle mid-stride freeze (march phase 0.25 from
  // cast.ts), rod over the shoulder (pre-pass, right hand gripping it where it crosses
  // the shoulder at (420, 349), ON the rod line), bucket in the left hand.
  carry: { mode: "march", expr: "smile", tilt: 7, hold: () => H1(420, 349),
    pre: (p, g) => rodShoulder(p, g.u), post: (p, g) => bucketL(p, g) },
  // S09 Ujangkeju shows the phone: phone held up at face level, tilted toward the left
  // (toward the tetangga, -14 deg), head tilted toward the phone.
  show: { mode: "stand", expr: "smile", tilt: -7, hold: () => H1(265, 395), hold2: () => HL(320, 415),
    post: (p) => {
      const prev = p.rot;
      p.rot = [rad(-14), 245, 345];
      phone(p, 245, 345);
      p.rot = prev;
    } },
  // S24 janda amused: one hand to the mouth (hold to (335, 330), at the mouth), head
  // tilt, smiling eyes; basket in the left hand (post-pass at the hang hand).
  amused: { mode: "stand", expr: "smile", tilt: -7, headTilt: -14, hold: () => H1(335, 330),
    post: (p, g) => { const [x, y] = g.hangHand(-1); basketAt(p, x, y, g.u); } },
};

/** one person: role + pose + phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs) and the wise-hand raise. */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose, phase = 0) => {
  const cfg = ROLES[role];
  const def = POSE[pose];
  const ex = EXPR[def.expr];
  // lean toward the partner for the joined-hands poses; the janda tilts her head in
  // EVERY pose. Basket/tilt: the janda leans TOWARD Ujangkeju (she is on the right, so
  // toward him is negative lean). Porch: both lean BACK on their hands (away from each
  // other in the torso) while their heads tilt toward each other.
  let tilt = def.tilt ?? 0, headTilt = def.headTilt ?? 0;
  if (pose === "wedding" || pose === "cheer") {
    tilt = role === "janda" ? -Math.abs(tilt) : Math.abs(tilt);
    headTilt = role === "janda" ? -Math.abs(headTilt) : Math.abs(headTilt);
  } else if (pose === "basket" || pose === "tilt") {
    if (role === "janda") { tilt = -Math.abs(tilt); headTilt = -Math.abs(headTilt); }
  } else if (pose === "porch") {
    tilt = role === "janda" ? Math.abs(tilt) : -Math.abs(tilt);
    headTilt = role === "janda" ? -Math.abs(headTilt) : Math.abs(headTilt);
  }
  if (role === "janda" && headTilt === 0) headTilt = -6;
  const g = geom(cfg.seed, def.mode, phase, def.facing ?? 0);
  // rod over the shoulder first (pre-pass): the torso hides its middle.
  def.pre?.(p, g);
  bodyFront(p, cfg.outfit, {
    phase, expr: ex.expr, mode: def.mode, lookUp: ex.lookUp ?? 0, blink: def.blink ?? false,
    tilt, headTilt, wave: def.wave, point: def.point, openHands: def.openHands, prop: def.prop ?? null,
    hold: def.hold?.(g, role, phase), hold2: def.hold2?.(g, role, phase),
    facing: def.facing ?? 0, seed: cfg.seed,
  });
  // janda long hair (strands + earrings) before the pose post-pass, so a raised basket
  // (S22) reads in front of the hair. The strands use the EXACT head transform
  // bodyFront uses (head angle Ah = tilt + headTilt about the chin, plus the chin
  // translation from the body lean about the hips; sway is 0 for the janda's
  // stand/sit modes), so they rotate with the head instead of staying static
  // while the face slides under them (batch 1f S22 defect).
  if (role === "janda") {
    const A = tilt, Ah = A + headTilt, aRad = rad(A);
    const cpx = 300 - (g.chin - g.hipY) * Math.sin(aRad), cpy = g.hipY + (g.chin - g.hipY) * Math.cos(aRad);
    jandaHair(p, g, [rad(Ah), 300, g.chin, cpx - 300, cpy - g.chin]);
  }
  def.post?.(p, g, role, phase);
};
