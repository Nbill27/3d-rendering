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
  const torsoBot = (mode === "sit" ? sole - 0.2 * HH : mode === "kneel" ? sole - 0.5 * 1.4 * HH : sole - 1.4 * HH) + bob;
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
  // olive-khaki shirt, no text, no tiger. FIX-KDM (2026-12-10): this role
  // is kept for legacy only and is no longer staged anywhere; wowo found
  // the plain-to-KDM switch a bug, so every shot now uses "ujangkeju".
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
  // Teman (BLOK TERAS, CHARACTER_BIBLE.md CHAR_TEMAN): plain dark
  // blue shirt #2E4A6B with no text, dark jeans, shoes, light tan
  // skin, short dark hair, no beard. The SAME one friend in every
  // friend shot; Ujangkeju wears KDM, the friend never does.
  teman: {
    outfit: { jacket: "#2E4A6B", pants: "#2E3440", boots: "#3A2A28", skin: SKIN_TAN, hat: "hair",
      hair: HAIR_SHORT, noButtons: true },
    seed: 41,
  },
  // Ibu (BLOK TERAS, CHARACTER_BIBLE.md CHAR_IBU): woman in her 50s,
  // pale cream skin, dark hair tied back, tired but calm face, LOCK
  // outfit light grey daster #C9C2B8 (old bell dress), brown sandals,
  // no uniform, no kebaya.
  ibu: {
    outfit: { jacket: "#C9C2B8", dress: "#C9C2B8", pants: "#8A7A6A", boots: "#8A6B45", skin: SKIN_PALE,
      hat: "hair", hair: HAIR_DARK },
    seed: 43,
  },
  // Penagih utang (BLOK TERAS, CHARACTER_BIBLE.md CHAR_PENAGIH):
  // generic adult figure, no clear face, no name, no brand; plain
  // dark clothes, dark cap, holding a generic bill paper. LOCK: never
  // close-up, never visually threatening, never holding a weapon,
  // never shouting; only comes, knocks on the fence, points at the
  // paper, then passes by. Staged far, small, and DOF-blurred.
  penagih: {
    outfit: { jacket: "#2A2A30", pants: "#2A2A30", boots: "#1A1A1A", skin: SKIN_WARM, hat: "cap",
      cap: "#1A1A1A", hair: HAIR_DARK, noButtons: true },
    seed: 47,
  },
};

/** pose-expression names (story.ts CharPose acting) mapped to old FACE entries.
 *  calm->neutral, stern->stern, smile->smile_closed, grumpy->stern, sweet->smile_closed,
 *  scheming->sceptic (peek, S09 tetangga), sly->scheming (S25, asymmetric smirk),
 *  sheepish->sceptic, peek->sceptic, grin/biggrin->grin (open D with a
 *  teeth band, never a red oval), laugh->laugh, half->neutral, amused->smile_closed,
 *  sad->sad, bored->bored, shout->shout, hopeful->hopeful (+lookUp 1), listen->listen
 *  (+lookUp 1), surprised->shock. */
type PoseExpr = "calm" | "raised" | "stern" | "smile" | "sad" | "shout" | "grumpy" | "surprised" | "half" | "grin" | "sheepish" | "sweet" | "scheming" | "sly" | "laugh" | "hopeful" | "amused" | "bored" | "biggrin" | "listen" | "yawn";
const EXPR: Record<PoseExpr, { expr: OldExpr; lookUp?: number }> = {
  calm: { expr: "neutral" }, raised: { expr: "sceptic" }, stern: { expr: "stern" },
  smile: { expr: "smile_closed" }, sad: { expr: "sad" }, shout: { expr: "shout" },
  grumpy: { expr: "stern" }, surprised: { expr: "shock" }, half: { expr: "neutral" },
  grin: { expr: "grin" }, sheepish: { expr: "sceptic" }, sweet: { expr: "smile_closed" },
  scheming: { expr: "sceptic" }, sly: { expr: "scheming" }, laugh: { expr: "laugh" }, hopeful: { expr: "hopeful", lookUp: 1 },
  amused: { expr: "smile_closed" }, bored: { expr: "bored" }, biggrin: { expr: "grin" },
  listen: { expr: "listen", lookUp: 1 },
  // BLOK KAMAR (N05): just woke up, yawning. The old "whistle" FACE
  // entry (dash/closed eyes + small "o" mouth) is the closest yawn in
  // the old engine: eyes shut, mouth open in a small O. No new FACE
  // entry, only this alias, so every other pose is untouched.
  yawn: { expr: "whistle" },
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

/** clasped hand hold (S23, batch 1g): the two joined hands must read as a HAND
 *  HOLD, not two open palms touching at face height. Same palm ellipse as fan(),
 *  but the 4 fingers point TOWARD the partner (side) and slightly DOWN, short
 *  (8u to 20u, ~7u past the palm) so they lie over the other hand's palm and
 *  cup it, instead of splaying up-out like the fan. One hand is drawn over the
 *  other in render order (janda's billboard draws after Ujangkeju's). */
const clasp = (p: Pen, hand: P2, side: number, u: number, skin: string = SKIN_TAN) => {
  p.ell(hand[0], hand[1], 13 * u, 11 * u, skin, 2.5 * u);
  for (const [dx, dy] of [[0.95, -0.15], [1.0, 0.3], [0.85, 0.65], [0.55, 0.9]] as const) {
    const base: P2 = [hand[0] + side * dx * 8 * u, hand[1] + dy * 8 * u];
    const tip: P2 = [hand[0] + side * dx * 20 * u, hand[1] + dy * 20 * u];
    taper(p, base, tip, 5 * u, 3.2 * u, INK);
    taper(p, base, tip, 3.6 * u, 2.2 * u, skin);
  }
};

/** ONE clasped-hands join (S28 cheer, batch 1j): the two raised hands must
 *  read as ONE joined clasp. The 1i claspUnit failed for a draw-order reason,
 *  not a size reason: the two billboards are coplanar at z 0 and Ujangkeju's
 *  plane centre is nearer the S28 camera, so his billboard is drawn first in
 *  the opaque pass and wins the depth test at the shared world point; no palm
 *  on the janda's canvas can ever cover his hand dot (the 18u palm also left
 *  it peeking by about 3u, verified by projection at the mid still). This
 *  draws the join ONCE, on Ujangkeju's canvas (the winning canvas), in his
 *  post-pass, so his dot and arm-end are covered on the same canvas and her
 *  dot and arm-end are covered in screen space where they meet the palm.
 *  Two-tone palm (left half pale, right half tan, split by a clip), so each
 *  set of fingers crosses onto the opposite skin tone and reads; 4 tan + 4
 *  pale fingers point UP and interleave at the top, like raised clasped
 *  hands (arms come from below, fingers point skyward). Palm 22u by 26u
 *  covers both dots with 17u or more margin at the mid still (verified by
 *  projection; worst case over the shot 18u). The janda's post draws
 *  nothing. S23 is untouched (clasp() still used only there). */
const claspJoin = (p: Pen, hand: P2, u: number) => {
  const [hx, hy] = hand, rx = 22 * u, ry = 26 * u;
  p.ell(hx, hy, rx, ry, SKIN_TAN, 2.5 * u);
  p.clip([[hx - rx, hy - ry], [hx, hy - ry], [hx, hy + ry], [hx - rx, hy + ry]],
    () => p.ell(hx, hy, rx, ry, SKIN_PALE, 2.5 * u));
  // Ujangkeju's fingers: from the lower right, up across the palm to the upper left.
  for (const [bx, by, tx, ty] of [[16, 12, -6, -16], [18, 6, -2, -19], [17, 0, 2, -20], [14, -6, 6, -19]] as const) {
    const base: P2 = [hx + bx * u, hy + by * u];
    const tip: P2 = [hx + tx * u, hy + ty * u];
    taper(p, base, tip, 4.6 * u, 3.4 * u, INK);
    taper(p, base, tip, 3.4 * u, 2.4 * u, SKIN_TAN);
  }
  // the janda's fingers: from the lower left, up across the palm to the upper right.
  for (const [bx, by, tx, ty] of [[-16, 12, 6, -16], [-18, 6, 2, -19], [-17, 0, -2, -20], [-14, -6, -6, -19]] as const) {
    const base: P2 = [hx + bx * u, hy + by * u];
    const tip: P2 = [hx + tx * u, hy + ty * u];
    taper(p, base, tip, 4.6 * u, 3.4 * u, INK);
    taper(p, base, tip, 3.4 * u, 2.4 * u, SKIN_PALE);
  }
};

/** cupped hand (S09 tetangga peek, batch 1h): a shading palm, no splayed fingers.
 *  Same palm ellipse as fan(), but NO finger strokes: the 1g fan at the temple
 *  read as a splayed starfish. A bare palm + the reaching arm reads as a hand
 *  shading the eyes. */
const cup = (p: Pen, hand: P2, u: number, skin: string = SKIN_TAN) => {
  p.ell(hand[0], hand[1], 13 * u, 11 * u, skin, 2.5 * u);
};

/** a phone in the hand: dark rounded rectangle with a light screen. */
const phone = (p: Pen, x: number, y: number, w = 54, h = 96) => {
  p.poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], "#20242A", 8);
  p.poly([[x - w / 2 + 6, y - h / 2 + 6], [x + w / 2 - 6, y - h / 2 + 6], [x + w / 2 - 6, y + h / 2 - 6], [x - w / 2 + 6, y + h / 2 - 6]], "#2E4A3A", 4);
};

/** BLOK KAMAR (N34/N48): the same drawn phone, but its screen shows a
 *  flat "0": the balance is gone. The "0" is light on the dark-green
 *  screen, centred, so it reads at close-up/medium scale. Used only
 *  by the shrugPhone and pointZero poses; the shared phone() helper
 *  is untouched. */
const phoneZero = (p: Pen, x: number, y: number) => {
  phone(p, x, y);
  rotText(p, "0", x, y, "800 44px Poppins, sans-serif", "#E8F5E8");
};

/** BLOK HP/PINJOL (2026-12-10): small phone screens drawn on the
 *  character canvas, all generic, no brand, no logo, no URL, no
 *  bonus, no invitation to play. Screen rect is (x - 21, y - 42,
 *  42, 84) inside the 54 x 96 phone body; every inner element stays
 *  inside it. */
// N16: generic chat, green header + TEMAN, two grey bill bubbles,
// one outgoing bubble, red BLOKIR pill at the bottom.
const waChat = (p: Pen, x: number, y: number) => {
  phone(p, x, y);
  p.poly([[x - 21, y - 42], [x + 21, y - 42], [x + 21, y - 24], [x - 21, y - 24]], "#2E8A4A", 0);
  rotText(p, "TEMAN", x, y - 33, "800 11px Poppins, sans-serif", "#FFFFFF");
  p.poly([[x - 18, y - 18], [x + 2, y - 18], [x + 2, y - 2], [x - 18, y - 2]], "#E8E0D0", 0);
  p.poly([[x - 18, y + 2], [x + 2, y + 2], [x + 2, y + 18], [x - 18, y + 18]], "#E8E0D0", 0);
  p.poly([[x - 2, y + 22], [x + 18, y + 22], [x + 18, y + 34], [x - 2, y + 34]], "#C8E8B8", 0);
  p.ell(x, y + 36, 19, 6, "#C03A2E", 0);
  rotText(p, "BLOKIR", x, y + 36, "800 8px Poppins, sans-serif", "#FFFFFF");
};
// N17: generic pinjol form, dark header + PINJOL, three form rows,
// green DISETUJUI pill.
const pinjolForm = (p: Pen, x: number, y: number) => {
  phone(p, x, y);
  p.poly([[x - 21, y - 42], [x + 21, y - 42], [x + 21, y - 24], [x - 21, y - 24]], "#3A2A4A", 0);
  rotText(p, "PINJOL", x, y - 33, "800 11px Poppins, sans-serif", "#FFFFFF");
  for (const dy of [-16, -4, 8]) p.stroke([[x - 16, y + dy], [x + 16, y + dy]], 3, "#8A8378");
  p.ell(x, y + 30, 20, 8, "#2E8A4A", 0);
  rotText(p, "DISETUJUI", x, y + 30, "800 7px Poppins, sans-serif", "#FFFFFF");
};
// N29: the loss screen, red KALAH only, no invented balance.
const phoneLose = (p: Pen, x: number, y: number) => {
  phone(p, x, y);
  rotText(p, "KALAH", x, y - 4, "800 13px Poppins, sans-serif", "#E85A4A");
};
// N33: deposit screen, gold 500.000 + gold DEPOSIT button.
const phoneDeposit = (p: Pen, x: number, y: number) => {
  phone(p, x, y);
  rotText(p, "500.000", x, y - 16, "800 12px Poppins, sans-serif", "#F5C86A");
  p.ell(x, y + 16, 20, 10, "#C9A227", 0);
  rotText(p, "DEPOSIT", x, y + 16, "800 8px Poppins, sans-serif", "#141A2E");
};
// N45: the "pola kemenangan", 3x3 dot grid + a gold zigzag line.
const phonePattern = (p: Pen, x: number, y: number) => {
  phone(p, x, y);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) p.dot(x - 12 + c * 12, y - 24 + r * 14, 3, "#F5F0E8");
  }
  p.stroke([[x - 12, y - 24], [x, y - 10], [x + 12, y - 24], [x + 12, y + 4]], 3, "#F5C86A");
  rotText(p, "POLA", x, y + 26, "800 10px Poppins, sans-serif", "#F5C86A");
};

/** BLOK TERAS: a generic paper sheet (bill paper / job-offer paper):
 *  white rect, ink rim, grey text lines, no numbers, no brand, no
 *  logo, no URL. 100 x 130, drawn at (x, y); call sites keep it
 *  outside the torso (x 211-389) so no chest art is covered. */
const paperSheet = (p: Pen, x: number, y: number) => {
  p.poly([[x - 50, y - 65], [x + 50, y - 65], [x + 50, y + 65], [x - 50, y + 65]], "#F5F0E6", 4);
  for (const [dy, w] of [[-40, 70], [-24, 80], [-8, 60], [8, 80], [24, 55]] as const) {
    p.stroke([[x - w / 2, y + dy], [x + w / 2, y + dy]], 4, "#8A8378");
  }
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
 *  at (420, 349) sits ON the visible segment. p.band, the old rifle pattern.
 *  Fix round 1i (merge): the rod barely read in S05 (only a short pale tip
 *  right of the head), so the band is thicker (2.5u to 4u) and darker
 *  (#5A4630 to #3A2A18). Same line, same poses (carry/trudge/hope).
 *  Fix round 1j: the rod is still the weakest prop read in S05, so the band
 *  thickens again (4u to 5u) and the tip section is thicker still (6.5u from
 *  (505, 255) to the tip), so the tip reads without moving the tip point:
 *  lengthening the tip would push it off-frame at the S18 mid (the old tip
 *  already sits at 98.4% there; even +15u reaches 100.2%). The grip hand
 *  (420, 349) sits 1.3u off the unchanged line, inside the 5.9u half-width.
 *  Same line, same base, same poses. */
const rodShoulder = (p: Pen, u: number) => {
  p.band([[150, 640], [540, 220]], "#3A2A18", 5 * u, 1.2 * u, "round");
  p.band([[505, 255], [540, 220]], "#3A2A18", 6.5 * u, 1.2 * u, "round");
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
  // Batch 1g (S24): the strips were LONG (botY chin+0.75*HH = 575) and only ~15u
  // inside the head edge, so under the amused head turn (Ah -21 deg) the LEFT
  // strip's bottom swung toward the face centre: rotated centreline (125, 292)
  // to (240, 602) passes x ~165 at y 400, inside the rotated face (left edge
  // ~150), a thin diagonal strand across the cheek/jaw. FIX: strips SHORTENED
  // to chin+0.35*HH (484, ending at the jaw, not the chest) and moved OUT to
  // +-121u from the centre (head half-width 118u, so they fall just BESIDE the
  // face): rotated left centreline (102, 300) to (184, 525) stays at or left of
  // the face edge at every y (at y 400, x ~140 vs face edge ~150). S22/S25 keep
  // the same rotating transform, only the strip geometry changed.
  const topY = g.hc - 45, botY = g.chin + 0.35 * g.HH;
  const prev = p.rot;
  if (headRot) p.rot = headRot;
  p.poly([[174, topY], [170, botY], [180, botY], [184, topY]], HAIR_DARK, 2.5);
  p.poly([[416, topY], [420, botY], [430, botY], [426, topY]], HAIR_DARK, 2.5);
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
  /** holdBehind (S07 fish, batch 1i): draw the hold reach arm BEHIND the torso
   *  (front: false in the toon.ts SIT branch) instead of over it, so the arm
   *  cannot cover chest art. Only the hold arm; hold2 stays in front. */
  holdBehind?: boolean;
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
// Batch 1g, phone-to-ear clearance: phoneEarL/R are drawn in UNROTATED design
// space, but the face ROTATES with the body tilt about the chin, sliding the
// near eye ~46u toward the phone: S12 tilt -8 moves the left eye to (223, 309),
// its lid spans x 206-240, while phoneEarL's right edge is 215, so the phone
// overlaps the outer 9u of the eye; S25 tilt +8 moves the right eye to (377, 309),
// lid spans 360-393, phoneEarR's left edge is 385, overlapping 8u. The shared
// helpers are NOT moved (S26 sweet's phone right edge is already at 98.8% of
// frame; S13/S14/S15 were not flagged): instead each flagged pose gets its own
// ear phone, clear of its rotated eye.
// S12 phoneListen (tilt -8): phone centre (155, hc), right edge 182 = the head
// edge, 15u clear of the rotated left eye's left edge (197, shock eye radius
// 11u). Hand at the phone's bottom edge (155, hc+48).
const earLListen = (g: Geom): Hold => ({ side: -1, at: [155, g.hc + 48] });
const phoneEarLListen = (p: Pen, g: Geom) => phone(p, 155, g.hc);
// S25 scheme (tilt +8): phone centre (442, hc+29), left edge 415, 22u clear of
// the rotated right eye's right edge (393). Hand at the phone's bottom edge
// (442, hc+77). Still at the ear (head edge 418), still phone-to-ear.
const earRScheme = (g: Geom): Hold => ({ side: 1, at: [442, g.hc + 77] });
const phoneEarRScheme = (p: Pen, g: Geom) => phone(p, 442, g.hc + 29);
// S03 true close-up only (fix round 1e coordinator addendum): the phone at the
// right ear (412, hc) sits entirely off-frame at the 1e close-up (centre 117.6%,
// left edge 106.7%). The close-up phone is tucked against the ear/jaw instead:
// centre (370, hc + 30), hand at its bottom edge (370, hc + 78). It spans design
// x 343-397, clear of the right eye (about 331) and the mouth, and reads about
// half in frame at the right edge (left edge about 90%, centre about 101%).
const earRClose = (g: Geom): Hold => ({ side: 1, at: [370, g.hc + 78] });
const phoneEarRClose = (p: Pen, g: Geom) => phone(p, 370, g.hc + 30);
/** screen detail for the S03 close-up phone only (fix round 1j): at close-up
 *  scale the phone reads as a flat green slab, so the screen gets three
 *  lighter-green UI lines. Drawn only in phoneHip (S03); the shared phone()
 *  helper is untouched, so every other phone shot is unchanged. Lines are
 *  placed relative to the phone centre (x, y); the visible left half of the
 *  screen shows them at screen x 94.6% and y 40.5/42.8/49.6% at the mid. */
const phoneScreenDetail = (p: Pen, x: number, y: number) => {
  const L = "#7FA88A";
  p.stroke([[x - 15, y - 32], [x + 15, y - 32]], 3, L);
  p.stroke([[x - 15, y - 22], [x + 8, y - 22]], 3, L);
  p.stroke([[x - 15, y + 8], [x + 15, y + 8]], 3, L);
};
const hipL = (): Hold => ({ side: -1, at: [235, 600] }); // free hand ON the hip, elbow out
/** Ibu's patterned daster (FIX-TERAS2, extracted 2026-12-10 for BLOK
 *  AKHIR so N36 reuses the exact same motif as N39): a darker waist
 *  sash across the bell dress + three small flowers on the skirt, all
 *  inside the dress span (half-width 0.41*W). Same ops, same order as
 *  the inline version in broomCarry, so N39 renders byte-identical. */
const ibuDaster = (p: Pen, g: Geom) => {
  const dx0 = g.tcx - 0.36 * g.W, dx1 = g.tcx + 0.36 * g.W, wy = g.chin + 0.78 * g.HH;
  p.band([[dx0, wy], [dx1, wy]], "#8A7A5A", 9 * g.u, 1.5 * g.u, "round");
  for (const [fx, fy] of [[-0.2, 1.05], [0.16, 1.2], [0, 1.38]] as const) {
    const cx = g.tcx + fx * g.W, cy = g.chin + fy * g.HH;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      p.dot(cx + Math.cos(a) * 4.5 * g.u, cy + Math.sin(a) * 4.5 * g.u, 2.6 * g.u, "#C98A7A");
    }
    p.dot(cx, cy, 2.8 * g.u, "#8A5A3A");
  }
};
const bucketL = (p: Pen, g: Geom) => { const [x, y] = g.hangHand(-1); bucketAt(p, x, y, g.u); };

/** per-pose acting. tilt deg (old lean is a rotation about the hips, roughly round-3
 *  lean px / 4); headTilt deg (head bowed = nod, head back = chin up). All coordinates
 *  are design units, verified against geom() (fix1e_workerA.md section 1d). Shared
 *  poses (wedding / cheer / porch / basket / tilt) flip tilt per role in drawPerson:
 *  the couple leans toward each other for the joined hands, away for the porch lean-back.
 *  Joined hands meet at one world point (scale-corrected): S23 wedding UJ (488, 558) /
 *  janda (112, 536) -> world (0.81, 0.90) (batch 1g: was (488, 400)/(112, 400) ->
 *  (0.81, 1.24) UJ / (0.81, 1.18) janda, 6.2 cm apart in y and at chin height);
 *  S28 cheer UJ (488, 120) / janda (112, 75) -> world (0.81, 1.85). Round-3 janda
 *  hands sat 9 cm low (the 1d S28 defect). */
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
  // Fix round 1j: the phone reads as a flat green slab at this scale, so the
  // post adds three lighter-green screen lines (phoneScreenDetail, S03 only).
  // The hip hand is NOT shaped: it projects to (46.2, 108.8) at the mid, off-frame
  // below, so shaping it would change nothing in S03 (hipL is shared with S24/S25).
  phoneHip: { mode: "stand", expr: "stern", tilt: -10, hold: (g) => earRClose(g), hold2: () => hipL(),
    post: (p, g) => { phoneEarRClose(p, g); phoneScreenDetail(p, 370, g.hc + 30); } },
  // S12 "Jemput aku dong": phone at the LEFT ear, RIGHT hand FLAT open palm on the
  // chest (hold + old finger fan), listening wide eyes, lean back.
  // Batch 1g: (a) the phone moves to the listen-specific ear position (155, hc):
  // the shared phoneEarL (188, hc) overlaps the outer 9u of the rotated left eye
  // (tilt -8 slides it to (223, 309), lid spans 206-240); the new right edge 182
  // is the head edge, 15u clear of the shock eye's left edge (197). (b) the face
  // switches listen -> surprised (existing FACE entry "shock": white 11u round
  // eyes + pupil, the only wide-eye entry; mouth becomes O, which reads as
  // worried listening for "aku nggak betah di pondok"). listen's lookUp forces
  // "dot" eyes in faceFront, so no listen variant can read wide.
  phoneListen: { mode: "stand", expr: "surprised", tilt: -8, hold: (g) => earLListen(g), hold2: () => H1(370, 440),
    post: (p, g) => { phoneEarLListen(p, g); fan(p, [370, 440], 1, g.u); } },
  // S04 "Transfer sekarang!": phone at the LEFT ear, RIGHT finger jabbing up (old point
  // + pointing finger), shout face (stern brows + O mouth).
  shout: { mode: "stand", expr: "shout", tilt: 8, hold: (g) => earL(g), point: 1, post: (p, g) => phoneEarL(p, g) },
  // walk (unused by charSlots): old march legs, arms swing via the hang.
  walk: { mode: "march", expr: "calm", tilt: 7 },
  // S06 pede in the KDM shirt: chest out (lean back), big grin, BOTH hands hooked
  // in the shirt at the sides.
  // Batch 1g: the 1f hands (250, 540)/(350, 540) were WRONG about the text: the
  // ink dots (radius 13u = 31) span y 509-571, and SILIWANGI (y 514, glyphs
  // ~503-525, x ~235-365) runs straight through both dots, so only "'WANGI"
  // read. The hands move OUT to the shirt sides and DOWN to y 565: dots span
  // x 189-251 / 349-411, y 534-596, so their tops (534) clear the SILIWANGI
  // bottom (525) by 9u and their inner edges clear the tiger (x 260-351) by
  // 9u / 2u. Thumbs hooked at the shirt side seams, chest out kept.
  proud: { mode: "stand", expr: "biggrin", tilt: -7, hold: () => HL(220, 565), hold2: () => H1(380, 565) },
  // S07 no bite: sitting on the bank, leaning FORWARD toward the rod, BOTH hands ON the
  // rod (hold targets on the rod line (180, 940)-(460, 660): grips (220, 900) and
  // (446, 676)), hands re-dotted over the rod so they read as GRIPS. Flat BORED stare.
  // Batch 1g: the rod band was drawn POST-pass, OVER the torso, diagonally across
  // the chest: in SIT mode KDM sits at y 739 (chin 683 + 0.25*HH, NOT the stand
  // y 470), and the band crosses it at x 391 (band half-width ~6, so 385-397,
  // over the M's right edge) and SILIWANGI at y 784, x 352 (over "NGI"). FIX:
  // the band moves to the PRE-pass (before bodyFront), so the torso hides its
  // middle and only the stubs outside the torso show: the rod reads as passing
  // BEHIND him, hands gripping it where it passes behind. The tip stroke
  // (460, 660)-(485, 800) stays post-pass: at y 739 it is x 474, 85u right of
  // the torso edge (389), clear of all chest art.
  // Batch 1h: the 1g grips (330, 809)/(400, 729) still covered shirt text: the
  // (330, 809) dot overlaps the middle of SILIWANGI by 13.7u and the (400, 729)
  // dot overlaps the KDM right edge by 15.7u. Both grips move ALONG the rod line
  // to (315, 826)/(446, 676): grip 1 clears the SILIWANGI glyph bottom (792) by
  // 3.3u and the KDM glyph bottom (761.5) by 33.8u; grip 2 clears the KDM right
  // edge (385) by 30.3u in x and sits outside the torso, on the visible rod.
  // Trade-off recorded: grip 1 sits over the tiger's head/ears (the rod crosses
  // the tiger band for x 243-317); the task criterion is KDM/SILIWANGI only.
  // Batch 1i: the 1h grips still failed (KDM reads "<DM", S of SILIWANGI partly
  // clipped, grip1 over the tiger's head/ears). ROOT CAUSE, measured in the 1h
  // still: the K and the S are covered by the LEFT ARM, not the dot (the arm
  // from the left shoulder (259, 700) to the grip runs straight down the K and
  // the S; the dot at (315, 826) only covers the tiger). Moving the dot along
  // the rod cannot fix the arm: any arm from that shoulder to a grip below the
  // text rows crosses the K/S column, and on the 1g rod the only dot position
  // clearing KDM/SILIWANGI/tiger-head-ears is the bottom end (250, 900), where
  // the dot still grazes the tiger body and has no visible rod under it. So:
  // (1) the left (hold) arm draws BEHIND the torso (holdBehind, toon.ts SIT
  // branch; the right arm stays in front, S32 porch is untouched), so no arm
  // crosses the chest art; (2) the rod line moves to (180, 940)-(460, 660) and
  // grip1 to (220, 900), on the rod's visible lower-left stub: the dot clears
  // KDM by 100u, SILIWANGI by 74u, the tiger head/ears by 40u and the tiger
  // body by 9u of clear space past the dot edge, and 25u of rod shows
  // below-left of the dot, so the hand reads as gripping it. Grip2 (446, 676)
  // is unchanged; the new rod passes 2u from its centre, inside the dot.
  // Trade-off recorded: the dot overlaps the top of the left thigh (dark on
  // dark, about 22u) and sits at the torso's left edge; the left arm itself is
  // not visible (it passes behind the torso, as the rod does).
  fish: { mode: "sit", expr: "bored", tilt: 10, holdBehind: true, hold: () => HL(220, 900), hold2: () => H1(446, 676),
    pre: (p, g) => { p.band([[180, 940], [460, 660]], "#5A4630", 2.5 * g.u, 1.2 * g.u, "round"); },
    post: (p, g) => {
      p.stroke([[460, 660], [485, 800]], 1.2 * g.u, INK);
      p.dot(220, 900, 13 * g.u); p.dot(446, 676, 13 * g.u);
    } },
  // S09 tap: head down, both hands holding the phone LOW at waist height.
  // Batch 1g: the 1f phone (300, 520) spans y 472-568, x 273-327, dead centre on
  // SILIWANGI (y 514, x ~235-365), and the hand dots (250/350, 520) cover it
  // too. The phone + both hands move DOWN to y 680, below the torso (torsoBot
  // 660): phone spans y 632-728, so its top clears the SILIWANGI bottom (525)
  // by 107u and only kisses the tiger's paws (y 632-638, 6u). Hands at
  // (255, 680)/(345, 680) grip the phone's sides. Face still reads fully
  // (phone is 267u below the chin), head bowed looking down at the low phone.
  tap: { mode: "stand", expr: "calm", tilt: 8, headTilt: 12, hold: () => HL(255, 680), hold2: () => H1(345, 680),
    post: (p) => phone(p, 300, 680) },
  // S09 tetangga peeks: leaning in, right hand shading the eyes at brow height (hold +
  // cup), one eyebrow raised (sceptic), head tilted toward the phone.
  // Batch 1h: the 1g fan at (460, 270) read as a splayed starfish at his temple.
  // The fan is replaced by a cupped palm (cup: palm ellipse, no splayed fingers);
  // the point (460, 270) is unchanged.
  peek: { mode: "stand", expr: "scheming", tilt: 9, hold: () => H1(460, 270),
    post: (p, g) => cup(p, [460, 270], g.u, SKIN_WARM) },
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
  // facing the rod (facing 1), right arm swung OUT sideways in a dismissive wave,
  // head tilted AWAY from the phone, mouth a flat busy line (neutral, NOT
  // surprised). Phone lowering in the left hand.
  // Batch 1g DIAGNOSIS: the old wave arm read VERTICAL because bodyFront's wave
  // hand is fixed at geom waveHand(1) = (478, 249) from the shoulder (383, 440):
  // dx 95, dy -191, angle 63.5 deg above horizontal, hand only 60u right of the
  // head edge (418) and above the head centre. The wave formula lives in toon.ts
  // (not owned here), so the pose drops wave: 1 and reaches with a HOLD instead:
  // right hand to (520, 305), vector (137, -135) from the shoulder, angle 44.6
  // deg, hand 102u clear of the head edge at head-centre height, fan fingers
  // up-right from there. Facing 1 (turn toward the rod, right side) is kept.
  dismiss: { mode: "stand", expr: "calm", tilt: -8, facing: 1, hold: () => H1(520, 305), hold2: () => HL(185, 540),
    post: (p, g) => { phone(p, 175, 490); fan(p, [520, 305], 1, g.u); } },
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
  // janda, CLASPED hand hold (hold + clasp), GRIN mouth (open D with teeth band).
  // Batch 1g: the old join read as a face-height touch for two reasons. (1) HEIGHT:
  // y 400 is chin height (chin 413); a hand hold at chin height is a touch, not
  // a hold. The meeting point moves DOWN to a natural holding height, world y
  // 0.90: Ujangkeju (484, 558), janda (112, 536) (her scale 0.95 makes the same
  // world y). (2) SHAPE: two open fans splay up-out, a high-five. The clasp
  // helper cups the fingers toward the partner, over the other hand's palm.
  // WORLD MEETING POINT CHANGED (hold requires it): old (0.81, 1.24) UJ /
  // (0.81, 1.18) janda, 6.2 cm apart in y (the 1e header's "one world point"
  // ignored her 0.95 scale); new (0.81, 0.90) for BOTH, x unchanged (0.806 /
  // 0.814). Kneel half verified at f1820, wedding half at the mid f1836.
  // Batch 1h: the kneel is now a REAL kneel (toon.ts kneel branch lowers torsoBot
  // to sole - 0.5*Bd.legs*HH, hips drop 157u, head 7.2 screen points below the
  // wedding-half height). BOTH arms reach UP from the lowered shoulders to the
  // clasp: hold2 added, left hand to the same UNCHANGED meeting point (484, 558),
  // so the hands still meet the janda's at (~61, 50) on screen. Trade-off
  // recorded: the lowered shoulders sit at the KDM top line, so both reach arms
  // graze the tops of the K (left arm, worst 11u) and the M (right arm, worst
  // 10.9u); same order as the S21 startle hand's accepted 9u nick on the D.
  kneel: { mode: "kneel", expr: "grin", tilt: 8, hold: () => H1(484, 558), hold2: () => HL(484, 558),
    post: (p, g) => clasp(p, [484, 558], 1, g.u) },
  // S23 second half / wedding: both stand, joined hands at waist height, leaning
  // toward each other, wide grins. The hands MEET at one world point (0.81, 0.90)
  // (see the kneel comment for the 1g change); the clasp reads as a held hand.
  wedding: { mode: "stand", expr: "biggrin", tilt: 8,
    hold: (g, role) => (role === "janda" ? HL(112, 536) : H1(488, 558)),
    post: (p, g, role) => clasp(p, role === "janda" ? [112, 536] : [488, 558], role === "janda" ? -1 : 1, g.u, role === "janda" ? SKIN_PALE : SKIN_TAN) },
  // S24 no capital: hands TUCKED at the waist (hold + hold2 to the pockets), pocket
  // linings BIG and white (large visible triangles at the waist), shrug reads via the
  // tucked arms + linings + sheepish (sceptic) face; the old code has no shoulder raise.
  pockets: { mode: "stand", expr: "sheepish", tilt: -8, hold: () => HL(250, 600), hold2: () => H1(350, 600),
    post: (p) => {
      p.poly([[208, 588], [262, 588], [235, 648]], "#FFFFFF", 6);
      p.poly([[338, 588], [392, 588], [365, 648]], "#FFFFFF", 6);
    } },
  // S29 photographs the house: phone aimed UP at the house (rotated -35 deg, centre
  // (300, 372), raised from the 1f (300, 419)), one hand supporting it from below
  // at (300, 455), the other hand on its side at (355, 425); calm focused face
  // (neutral, lidded eyes), NOT startled. The shutter flash is worker B's.
  // Batch 1g (worker C correction of the 1f record): the 1f claim "phone centre
  // just above the chin" used the WRONG mapping (1000-d)*SU. The true mapping
  // is (975-d)*SU (plane geometry + S03 anchors): the old centre (300, 419) is
  // world (0, 1.321), screen (50.0, 42.4) at the mid f2354, essentially AT the
  // chin (50.0, 42.0), 0.2 points BELOW it, which is why QA read it as
  // chest-facing. The new centre (300, 372) is world (0, 1.433), screen
  // (50.0, 39.3), 2.7 points ABOVE the chin; its top-right corner (295, 312)
  // projects to (49.4, 35.4), above the mouth (50.0, 37.7). Eyes stay readable:
  // tilt +7 rotates the eyes to (283, 306)/(314, 313), and the phone's upper
  // boundary at those x is y 321/339, so both eyes clear it by 15u/26u. Hands:
  // left dot (300, 455) overlaps the phone's bottom edge (432) by 8u; right dot
  // (355, 425) sits on the phone's bottom-right corner (354, 397).
  foto: { mode: "stand", expr: "calm", tilt: 7, hold: () => HL(300, 455), hold2: () => H1(355, 425),
    post: (p) => {
      const prev = p.rot;
      p.rot = [rad(-35), 300, 372];
      phone(p, 300, 372, 60, 104);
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
  // Batch 1g: the old hand (430, 462) sat OUTSIDE the torso (right edge 389), so
  // it read as an arm out to the side. The hand moves ONTO the upper chest at
  // (360, 430): palm spans x 329-391, y 404-456, fully overlapping the torso.
  // It covers only the top 9u of the KDM "D" (KDM cap top ~447, centre y 470)
  // and clears SILIWANGI (top ~503) by 47u; the fan fingers point up toward
  // the chin, away from the text.
  startle: { mode: "march", expr: "surprised", tilt: -10, hold: () => H1(360, 430),
    post: (p, g) => fan(p, [360, 430], 1, g.u) },
  // S20 luck turns: chin up (headTilt -8), brows up and VISIBLE (hopeful + lookUp 1
  // with browDrop 18, so the brows sit on skin above the hairline), right hand FLAT
  // above the brow palm down shading the eyes (hold + fan with fingers up-LEFT across
  // the brow, forearm ends at the palm centre via the hold arm), bucket in the left hand.
  hope: { mode: "march", expr: "hopeful", tilt: 7, headTilt: -8, hold: () => H1(472, 240),
    pre: (p, g) => rodShoulder(p, g.u), post: (p, g) => { fan(p, [472, 240], -1, g.u); bucketL(p, g); } },
  // S28 marries the widow instead: joined hands raised HIGH above the heads and
  // actually TOUCHING at one world point (0.81, 1.85), bigger smiles (grin), lean in,
  // heads tilted together. Higher than wedding (y 120/75 vs 400).
  // Batch 1h: the 1g fan() post drew two separate open waving palms (fingers splay
  // up-out, a high-five). The post is now clasp() at the SAME raised points, so
  // the fingers cup toward the partner and the two hands read as ONE joined clasp.
  // Points unchanged: UJ (488, 120) / janda (112, 75), world (0.81, 1.85), screen
  // (65.7, 21.8). One entry covers both roles (role-dependent hold/post).
  // Batch 1j: the 1i claspUnit STILL did not read (one small pale hand
  // half-hidden behind Ujangkeju's dark arm, dark ball on top). ROOT CAUSE
  // (cast.ts): the billboards are coplanar at z 0 and his plane centre is
  // nearer the camera, so his billboard draws first in the opaque pass and
  // wins the depth test at the shared world point; no palm on the janda's
  // canvas can cover his dot, and the 18u palm left it peeking by ~3u.
  // The post now draws ONE join (claspJoin: two-tone palm, fingers pointing
  // up and interleaving) on Ujangkeju's canvas, from his hand point
  // (488, 120); the janda's post draws nothing. The lower and larger
  // staging was rejected: lowering the hands would repeat the 1g
  // face-height touch failure, and enlarging the unit on her canvas cannot
  // fix the draw-order root cause. Points and world meeting point
  // unchanged: UJ (488, 120) / janda (112, 75), world (0.81, 1.85),
  // screen (65.7, 21.4) at the mid. S23 is untouched.
  cheer: { mode: "stand", expr: "biggrin", tilt: 8, headTilt: 14,
    hold: (g, role) => (role === "janda" ? HL(112, 75) : H1(488, 120)),
    post: (p, g, role) => { if (role === "ujangkeju") claspJoin(p, [488, 120], g.u); } },
  // S26 "Buka warung kopi": phone at the ear, sweet-talk face, LEFT hand behind the
  // back with crossed fingers VISIBLE at design x about 120, clear of the torso edge
  // (torso edge is x about 205), with only a short sleeve stub crossing to it so the
  // hand reads as behind the back, not hanging at the side.
  // Fix round 1j: the crossed fingers were a tiny beige X (18u by 22u, about 30 px)
  // at the left edge, barely visible. Bigger X (30u by 30u, 9u strokes, about 50 px)
  // at the same centre (135, 625); bottom extent (135, 640) projects to 69.1%,
  // clear of the subtitle band top (69.8%). No palm under it: skin on skin
  // would hide the middle of the X.
  sweet: { mode: "stand", expr: "sweet", tilt: -7, hold: (g) => earR(g),
    post: (p, g) => {
      phoneEarR(p, g);
      p.stroke([[205, 610], [148, 622]], 30, SHIRT_KDM);
      p.stroke([[120, 610], [150, 640]], 9, SKIN_TAN);
      p.stroke([[150, 610], [120, 640]], 9, SKIN_TAN);
    } },
  // S25 calls his wife in Hong Kong: phone at the ear, scheming smirk (new FACE
  // "scheming", fix round 1j: same lid eyes and raised brow as sceptic, but the
  // mouth is "smirk2", an asymmetric smile arc with the right end kicked up,
  // so the sly grin reads instead of the small symmetric curve the sceptic
  // mouth gave; the peek pose (S09) keeps "scheming"->sceptic, untouched),
  // free hand ON THE HIP with a bent elbow out (hold2 to the hip point; the
  // reachArm elbow sticks out), torso leaning forward.
  // Batch 1g: the shared phoneEarR (412, hc) overlaps the outer 8u of the rotated
  // right eye (tilt +8 slides it to (377, 309), lid spans 360-393, phone left
  // edge 385). The scheme-specific phone (442, hc+29) has its left edge at 415,
  // 22u clear of the eye's right edge, still at the ear (head edge 418). See the
  // earRScheme / phoneEarRScheme helpers above for the full diagnosis.
  scheme: { mode: "stand", expr: "sly", tilt: 8, hold: (g) => earRScheme(g), hold2: () => hipL(),
    post: (p, g) => phoneEarRScheme(p, g) },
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

  // ================= BLOK KAMAR (Judol N01-N08, N34-N35, N43, N46-N48) =================
  // All coordinates are design units, verified against geom() like the
  // older poses: stand torso x 211-389, y 365-664, KDM text y ~470,
  // SILIWANGI y ~514, tiger y ~540-620; sit torso x 211-389,
  // y 632-930, KDM y ~739, SILIWANGI y ~784, tiger y ~800-880;
  // sit hips at design y 904 (world slot y + 0.15 m), feet at 967
  // (slot y + 0.02 m), so a sit figure on a floor mattress (top
  // 0.18 m) at slot y 0 sits with its seat at mattress height and
  // its stretched legs on the mattress edge. Hands and phones are
  // kept clear of the KDM/SILIWANGI/tiger rows unless the pose is
  // only ever used on the plain shirt (chest, N07, before FIX-KDM).
  // FIX-KDM (2026-12-10): N07 now wears the KDM shirt, so the chest pose's right
  // hand moves from (330, 470) to (330, 425), above the KDM cap top (447): the
  // 13u dot spans y 412-438 and clears the KDM text, while the hand still sits
  // on the upper chest pointing at himself.
  // N03 rebahan, main HP: sitting up on the floor mattress, leaning
  // back against the pillow (tilt -12, head back), lazy bored face,
  // phone held up in the right hand at (455, 490): its left edge
  // (428) clears the face right edge (418) by 10u, hand dot at the
  // phone's bottom edge (455, 538). Left hand rests on the mattress
  // at (180, 900), outside the torso (211).
  lounge: { mode: "sit", expr: "bored", tilt: -12, headTilt: -10, hold: () => H1(455, 538), hold2: () => HL(180, 900),
    post: (p) => phone(p, 455, 490) },
  // N05 baru bangun: sitting up in bed, yawning (whistle face: shut
  // eyes, small O mouth), head bowed (headTilt 12). Left hand rubs
  // the left eye (250, 590): the hold dot lands on the eye on
  // purpose, and the fan palm over it reads as a rubbing hand.
  // Right arm reaches down-right (440, 780) toward the phone lying
  // on the mattress beside the pillow (a 3D prop in world.tsx).
  wake: { mode: "sit", expr: "yawn", tilt: 6, headTilt: 12, hold: () => HL(250, 590), hold2: () => H1(440, 780),
    // FIX-BLOKKAMAR: the rubbing hand used fan() (4 thin fingers),
    // which rendered as 3 chopsticks at the eye. cup() is the old
    // cast's round mitten palm (same ellipse, no finger strokes).
    post: (p, g) => cup(p, [250, 590], g.u) },
  // N07 feeling bagus, jackpot besar: FIX-KDM (2026-12-10), N07 now wears the
  // KDM shirt, so the right hand sits on the UPPER chest (330, 425), above the
  // KDM text, pointing at himself, big grin, left palm open wide (210, 600)
  // with the cup mitten, the "jackpot besar" gesture. The left palm at x 210
  // sits at the torso's left edge, clear of the tiger (x 260-351).
  chest: { mode: "stand", expr: "biggrin", tilt: -7, hold: () => H1(330, 425), hold2: () => HL(210, 600),
    // FIX-BLOKKAMAR: the waist palm used fan() (claw fingers);
    // now a round mitten hand.
    post: (p, g) => cup(p, [210, 600], g.u) },
  // N08 kalah dua juta, kalah tiga juta: sitting on the mattress,
  // sad face, phone in the right hand at the side (430, 700): its
  // left edge (403) clears the torso right edge (389) by 14u, so no
  // chest art is covered. Left hand points at the empty wallet on
  // the floor (230, 640), above the KDM row (717).
  sitPhone: { mode: "sit", expr: "sad", tilt: 8, hold: () => H1(430, 700), hold2: () => HL(230, 640),
    post: (p) => phone(p, 430, 700) },
  // N34 modal harus dikembangkan: sitting on the mattress, phone
  // showing 0 in the right hand at the side (430, 700, same clear
  // spot as sitPhone), left palm open in a shrug (170, 620): left of
  // the torso (211) and below the face (which ends around y 650 at
  // x 230+), so the fan fingers clear his cheek (diag round 2: at
  // (210, 580) the fan overlapped the face edge). Half-closed eyes,
  // small nod.
  shrugPhone: { mode: "sit", expr: "half", tilt: -7, headTilt: 5, hold: () => H1(430, 700), hold2: () => HL(170, 620),
    // FIX-BLOKKAMAR: the shrug palm used fan() (claw, fingers near
    // the cheek read as chopsticks); now a round mitten hand.
    post: (p, g) => { phoneZero(p, 430, 700); cup(p, [170, 620], g.u); } },
  // N35 ujung-ujungnya habis lagi: sitting on the mattress, sad,
  // head bowed (headTilt 10), right hand reaching down toward the
  // phone lying on the mattress (400, 760, just right of the torso
  // at 389). Left hand rests on the mattress at (220, 850): on the
  // shirt's lower-left edge, left of the tiger (260), clear of it.
  // The phone itself is the 3D phoneCard in world.tsx (zero state),
  // lying flat on the mattress in front of him.
  dropPhone: { mode: "sit", expr: "sad", tilt: 8, headTilt: 10, hold: () => H1(400, 760), hold2: () => HL(220, 850) },
  // N43 pinjol menelepon: sitting on the mattress, staring at the
  // ringing phone leaning on the mattress foot in front of him (a
  // second phone rings on the side table), not picking up.
  // Surprised face, torso turned toward the phone (tilt 5), head up
  // (headTilt -5). Both hands rest on the mattress at the sides
  // (150, 900) and (450, 900), the porch pattern: outside the torso,
  // so no shirt art is covered and the hands read as planted on
  // the bed.
  watch: { mode: "sit", expr: "surprised", tilt: 5, headTilt: -5, hold: () => HL(150, 900), hold2: () => H1(450, 900) },
  // N47 utang sedikit jadi utang banyak: standing in front of the
  // bedroom desk, sceptic forced smile, both hands low toward the
  // receipt stacks: right arm REACHES level toward the big stack
  // (560, 495): from the shoulder (367, 441) the arm runs ~16 deg
  // below horizontal, its axis hitting the big stack on the desk,
  // so the gesture reads as pointing AT the stacks instead of
  // hanging at his sides. Left hand stays low (180, 640). The
  // reach arm is drawn BEHIND the torso (holdBehind, like the
  // fish pose) so it cannot cross the KDM/SILIWANGI/tiger art;
  // both cups sit outside the torso (211-389). Open palms (cup:
  // round mitten hands). FIX-BLOKKAMAR2 (2026-12-10): the old
  // both-hands-low version (440, 640) / (180, 640) read as
  // standing neutral, not pointing at anything. The engine's
  // point:1 arm was NOT used: it jabs ~45 deg up-right, which
  // would aim at the wall clock, not the stacks.
  pointTable: { mode: "stand", expr: "sheepish", tilt: -7, holdBehind: true, hold: () => H1(560, 495), hold2: () => HL(180, 640),
    post: (p, g) => { cup(p, [560, 495], g.u); cup(p, [180, 640], g.u); } },
  // N48 loop, tulis di komentar: standing close-up, pointing at the
  // camera (old point arm), one eyebrow raised (sceptic), phone
  // showing 0 in the left hand low (255, 700): its top (652) only
  // kisses the torso bottom edge (664) by 12u, clear of the tiger.
  pointZero: { mode: "stand", expr: "raised", point: 1, hold2: () => HL(255, 700),
    post: (p) => phoneZero(p, 255, 700) },
  // ---- BLOK TERAS/JALAN poses (2026-12-10) ----
  // N09 pinjam uang tetangga: at the bamboo fence, forced smile
  // (sheepish), head bowed a little. Right hand reaches open toward
  // the neighbour's hand at the right canvas edge (455, 620, outside
  // the torso); left hand holds his hat low (165, 650). The post
  // draws the hat in his left hand and, at the right edge, the
  // neighbour's cup palm handing over three thin green bills.
  begMoney: { mode: "stand", expr: "sheepish", tilt: 6, headTilt: 5, hold: () => H1(455, 620), hold2: () => HL(165, 650),
    post: (p, g) => {
      cup(p, [455, 620], g.u);
      p.ell(165, 650, 58, 16, "#B08D57", 4);
      p.poly([[128, 648], [140, 606], [190, 606], [202, 648]], "#B08D57", 4);
      p.stroke([[132, 632], [198, 632]], 3, INK);
      p.poly([[505, 545], [575, 545], [575, 560], [505, 560]], "#7A9A5A", 3);
      p.poly([[510, 562], [580, 562], [580, 577], [510, 577]], "#8AAA6A", 3);
      p.poly([[515, 579], [585, 579], [585, 594], [515, 594]], "#6A8A4A", 3);
      cup(p, [545, 600], g.u, SKIN_WARM);
    } },
  // N10 kapan mau kerja: standing shrug, both palms open at shoulder
  // height (old openHands, same as ask), sheepish face, slight nod.
  shrugStand: { mode: "stand", expr: "sheepish", tilt: -4, headTilt: 6, openHands: 1 },
  // N11 lagi cari peluang bisnis: confident thin smile, both hands
  // in the pockets. Hands at (235, 645)/(365, 645): at the hip
  // sides, below the tiger bottom (620), so the KDM/SILIWANGI/tiger
  // rows stay clear (the old pockets holds at y 600 sat on the
  // tiger's paws).
  pocketsConf: { mode: "stand", expr: "smile", tilt: -5, hold: () => HL(235, 645), hold2: () => H1(365, 645) },
  // N12 bisnis menghabiskan saldo rekening orang lain: points at the
  // camera (old point arm, diagonal up-out behind the torso), brows
  // up, small smile.
  pointSmall: { mode: "stand", expr: "smile", tilt: 6, point: 1 },
  // N15 besoknya ditagih: standing on the street, shrugs and points
  // at his phone as if showing a problem. Phone in the right hand
  // low at (420, 680): right of the torso edge (389), clear of all
  // chest art. Left palm open in a shrug (180, 600), left of the
  // torso (211).
  shrugPhoneStand: { mode: "stand", expr: "half", tilt: -7, headTilt: 5, hold: () => H1(420, 680), hold2: () => HL(180, 600),
    post: (p, g) => { phone(p, 420, 680); cup(p, [180, 600], g.u); } },
  // N15 teman: flat standing friend, stern face, arms hanging. No
  // holds on purpose: he stands still while Ujangkeju shrugs.
  flatStand: { mode: "stand", expr: "stern" },
  // N38 penagih: holds the generic bill paper up at (445, 470):
  // the paper spans x 395-495, clear of the torso right edge (389)
  // by 6u. Calm face, no threat.
  billHold: { mode: "stand", expr: "calm", hold: () => H1(445, 470),
    post: (p) => paperSheet(p, 445, 470) },
  // N38 tetangga: holds out the generic job-offer paper at (470,
  // 540), extended toward Ujangkeju's house, smiling.
  offerPaper: { mode: "stand", expr: "smile", tilt: 8, hold: () => H1(470, 540),
    post: (p) => paperSheet(p, 470, 540) },
  // N39 kerja, gengsi: sitting on the terrace, shrugging twice
  // (one static shrug pose; the second shrug is the same beat in
  // the VO, the motion clip carries the timing). Both palms open
  // at shoulder height; in SIT mode the shoulders sit at y ~660
  // and the hands at ~y 600, x ~155/445, clear of the sit KDM
  // row (y 739).
  sitShrug: { mode: "sit", expr: "sheepish", tilt: 8, openHands: 1 },
  // N39 ibu: standing at the door carrying a broom, tired but calm.
  // Right hand grips the broom at (440, 520); the stick runs down
  // to the floor (478, 905) with straw bristles fanning at the
  // bottom, all right of the torso edge (389). Left hand on the hip.
  broomCarry: { mode: "stand", expr: "calm", tilt: 5, headTilt: 8, hold: () => H1(440, 520), hold2: () => hipL(),
    post: (p, g) => {
      // Daster motif via the shared ibuDaster helper (same ops as the
      // old inline version, so N39 renders byte-identical). Drawn
      // before the broom so the broom stays in front.
      ibuDaster(p, g);
      p.stroke([[440, 520], [478, 905]], 7, "#8A6E3A");
      for (const dx of [-32, -16, 0, 16, 32]) {
        taper(p, [478, 905], [478 + dx, 955], 6 * g.u, 3 * g.u, "#C9A227");
      }
    } },
  // N41 omongannya setinggi langit: right arm points high up (old
  // point arm), left hand hangs low toward the ground (170, 820),
  // big grin, leaning back.
  pointUp: { mode: "stand", expr: "biggrin", tilt: -6, point: 1, hold2: () => HL(170, 820) },
  // N42 tanggung jawabnya serendah tanah: right hand points down at
  // the ground (440, 780), outside the torso; the post covers the
  // hand dot with a cup palm and a skin finger taper pointing down.
  // Head bowed (headTilt 12), small smile.
  pointDown: { mode: "stand", expr: "smile", tilt: 6, headTilt: 12, hold: () => H1(440, 780),
    post: (p, g) => {
      cup(p, [440, 780], g.u);
      taper(p, [440, 780], [452, 818], 9 * g.u, 4 * g.u, SKIN_TAN);
    } },
  // N49 omongannya miliaran: opens a big palm and points down
  // twice at the comment column below the frame. Right hand points
  // down (440, 780) like pointDown; left palm opens wide (170, 600).
  pointComment: { mode: "stand", expr: "smile", tilt: 8, headTilt: 10, hold: () => H1(440, 780), hold2: () => HL(170, 600),
    post: (p, g) => {
      cup(p, [440, 780], g.u);
      taper(p, [440, 780], [452, 818], 9 * g.u, 4 * g.u, SKIN_TAN);
      cup(p, [170, 600], g.u);
    } },
  // ---- BLOK HP/PINJOL poses (2026-12-10) ----
  // All coordinates verified against the same geom() the older
  // poses use: stand torso x 211-389, KDM text y ~470, SILIWANGI
  // y ~514, tiger y ~540-620; phones at the side (x 430) stay clear
  // of the torso right edge (389), hands at x 170-180 stay clear of
  // the torso left edge (211).
  // N16 lusa ditagih lagi, WA diblokir: close-up, phone in the
  // right hand at the side (430, 700) showing the generic chat
  // with the red BLOKIR pill; left palm open in a shrug (180, 600).
  // Relieved half-smile, as if the problem were solved (it is not:
  // the debt is unpaid).
  blockWa: { mode: "stand", expr: "half", tilt: -7, headTilt: 5, hold: () => H1(430, 700), hold2: () => HL(180, 600),
    post: (p, g) => { waChat(p, 430, 700); cup(p, [180, 600], g.u); } },
  // N17 belum selesai utang teman, sudah daftar pinjol: sitting on
  // the mattress at night, phone showing the generic pinjol form
  // with the green DISETUJUI stamp in the right hand (430, 700,
  // same clear spot as sitPhone); left hand points down at the
  // empty wallet on the floor (cup at (230, 640) + a skin taper
  // down to (222, 700); FIX-HP1: the first version left the arm
  // ending in a dark ball, no hand drawn).
  register: { mode: "sit", expr: "half", tilt: -7, headTilt: 5, hold: () => H1(430, 700), hold2: () => HL(230, 640),
    post: (p, g) => {
      pinjolForm(p, 430, 700);
      cup(p, [230, 640], g.u);
      taper(p, [230, 640], [222, 700], 9 * g.u, 4 * g.u, SKIN_TAN);
    } },
  // N19 pinjol cuma buat modal muter uang: right index finger
  // draws a circle in the air (cup palm at (470, 360) + a gold
  // circular arrow around it, leftmost arc point x 415, ~20u clear
  // of the face edge ~395), confident smile, head tilted toward
  // the finger.
  spin: { mode: "stand", expr: "smile", tilt: 6, headTilt: -6, hold: () => H1(470, 360),
    post: (p, g) => {
      cup(p, [470, 360], g.u);
      p.arc(470, 360, 55, 55, -30, 250, 6, "#F5C86A");
      p.poly([[463, 304], [443, 300], [452, 318]], "#F5C86A", 0);
    } },
  // N21 terus hilang tanpa jejak: standing close-up, flat face,
  // phone showing 0 low in the left hand (255, 700, same spot as
  // pointZero), right palm open in a small shrug (430, 620).
  zeroStare: { mode: "stand", expr: "half", tilt: -4, headTilt: 8, hold: () => H1(430, 620), hold2: () => HL(255, 700),
    post: (p, g) => { phoneZero(p, 255, 700); cup(p, [430, 620], g.u); } },
  // N29 kalau kalah, server lagi nggak berpihak: close-up, the
  // right arm points up at the server (old point arm, thick skin
  // finger, the scene-table beat), the KALAH phone in the left hand
  // low at the side (255, 700, the pointZero spot), half-closed
  // eyes. FIX-HP1: the first version shrugged with the same pose,
  // expression and camera side as N16, so the two shots read as
  // one frame; this version points up and shoots from the left.
  losePoint: { mode: "stand", expr: "half", tilt: -7, headTilt: 5, point: 1, hold2: () => HL(255, 700),
    post: (p) => phoneLose(p, 255, 700) },
  // N31 langsung merasa dirinya ahli strategi keuangan: phone
  // raised high in the right hand, tilted toward the left (-14 deg,
  // the show pattern), head tilted toward the phone, big grin;
  // left hand on the upper chest (330, 425, above the KDM cap top
  // 447, the chest-pose spot). Phone centre (445, 295): its
  // rotated top-left corner lands at (407, 255), ~18u clear of the
  // face edge (~389).
  raisePhone: { mode: "stand", expr: "biggrin", tilt: -7, headTilt: -8, hold: () => H1(465, 340), hold2: () => HL(330, 425),
    post: (p) => {
      const prev = p.rot;
      p.rot = [rad(-14), 445, 295];
      phone(p, 445, 295);
      p.rot = prev;
    } },
  // N32 pernah sekali menang lima ratus ribu: the 500.000 is the
  // 3D hero phoneCard (world.tsx, like N30's win100); the character
  // points up-right at it (old point arm) with a big grin, the
  // left hand low at the side (170, 820).
  pointWin: { mode: "stand", expr: "biggrin", tilt: 8, point: 1, hold2: () => HL(170, 820) },
  // N33 utang, malah dipakai deposit lagi: close-up, phone with the
  // gold DEPOSIT button in the right hand at the side (430, 700),
  // left hand points down at the empty wallet (cup at (230, 640) +
  // a skin taper down to (222, 700); FIX-HP1: the first version
  // left the arm ending in a dark ball, no hand drawn).
  tapDeposit: { mode: "stand", expr: "smile", tilt: -7, headTilt: 5, hold: () => H1(430, 700), hold2: () => HL(230, 640),
    post: (p, g) => {
      phoneDeposit(p, 430, 700);
      cup(p, [230, 640], g.u);
      taper(p, [230, 640], [222, 700], 9 * g.u, 4 * g.u, SKIN_TAN);
    } },
  // N45 masih sibuk mencari pola kemenangan: close-up, phone with
  // the 3x3 pattern grid in the right hand at the side (430, 700),
  // eyes following the pattern (half-closed, focused), left palm
  // open low (180, 600).
  patternTap: { mode: "stand", expr: "half", tilt: -7, headTilt: 10, hold: () => H1(430, 700), hold2: () => HL(180, 600),
    post: (p, g) => { phonePattern(p, 430, 700); cup(p, [180, 600], g.u); } },
  // ---- BLOK WARUNG poses (2026-12-10) ----
  // All coordinates verified against the same geom() the older
  // poses use: stand torso x 211-389, KDM text y ~470, SILIWANGI
  // y ~514, tiger y ~540-620; hands at x 170-180 stay clear of the
  // torso left edge (211), hands at x 430-450 stay clear of the
  // torso right edge (389).
  // N14 "Bro, bisa pinjam dulu nggak?": right palm open pleading
  // toward the friend who just got paid (450, 480, right of the
  // torso edge, clear of all chest art), left palm open low
  // (200, 580, left of the torso, above the tabletop so it reads:
  // FIX-WARUNG1, the first version at (200, 620) sat on the table
  // edge and hid behind it). Sheepish face.
  begPalm: { mode: "stand", expr: "sheepish", tilt: 6, headTilt: 5, hold: () => H1(450, 480), hold2: () => HL(200, 580),
    post: (p, g) => { cup(p, [450, 480], g.u); cup(p, [200, 580], g.u); } },
  // N14 teman baru gajian: holds three thin green bills up with
  // BOTH hands at chest centre (250/350, 470), the same bill greens
  // as the neighbour's hand-over in begMoney (N09), smiling.
  // FIX-WARUNG1: the first version held the bills in one hand at
  // the right canvas edge (445, 470), so at the N14 close-up camera
  // they sat past the frame edge and never showed. Centred bills
  // sit in front of his plain blue shirt (no chest art to cover)
  // and read at a glance.
  cashShow: { mode: "stand", expr: "smile", tilt: 6, hold: () => H1(350, 470), hold2: () => HL(250, 470),
    post: (p, g) => {
      p.poly([[252, 432], [348, 432], [348, 450], [252, 450]], "#7A9A5A", 3);
      p.poly([[258, 452], [342, 452], [342, 470], [258, 470]], "#8AAA6A", 3);
      p.poly([[264, 472], [348, 472], [348, 490], [264, 490]], "#6A8A4A", 3);
      cup(p, [250, 470], g.u);
      cup(p, [350, 470], g.u);
    } },
  // N22 paling hebat kalau lagi nongkrong: both arms spread wide
  // (old openHands), chest out, chin up, big grin, the boast.
  boast: { mode: "stand", expr: "biggrin", tilt: -7, headTilt: -8, openHands: 1 },
  // N23 ngomongin investasi, bisnis properti: right hand raised
  // palm-out beside the head (450, 380, right of the head edge
  // 418, at chin height), left palm open low (180, 580, above the
  // tabletop: FIX-WARUNG1, the first version at (180, 640) hid
  // behind the table), smiling like explaining a big plan.
  explain: { mode: "stand", expr: "smile", tilt: 6, hold: () => H1(450, 380), hold2: () => HL(180, 580),
    post: (p, g) => { cup(p, [450, 380], g.u); cup(p, [180, 580], g.u); } },
  // N24 rencana beli mobil sport: both hands grip a steering wheel
  // held up at his right side, at shoulder height (centre
  // (480, 410), r 46). FIX-WARUNG1: the first version put the
  // wheel low in front (300, 690), below the warung tabletop, so
  // it hid behind the table and the beat never read. FIX-WARUNG2:
  // the side wheel at chest height (480, 560) read, but the left
  // arm crossed the chest IN FRONT and covered KDM/SILIWANGI, and
  // swapping hold/hold2 did NOT fix it (the fix2 render was
  // byte-identical): holdBehind only works in SIT mode (toon.ts
  // line 1089); in STAND mode the side -1 arm always draws in
  // front and the side 1 arm is always front, so no flag can hide
  // a crossing arm. The real fix is geometric: route the crossing
  // arm ABOVE the chest text. With the wheel at shoulder height
  // the left arm runs almost level at y 380-410, above KDM
  // (top ~470) and clear of the head (right edge 418, wheel left
  // edge 434), so it covers only black shirt; the wheel's bottom
  // (456) clears KDM and its top (364) sits just below the chin,
  // beside the jaw. He holds the wheel up like a kid pretending
  // to drive, big grin, the sports-car dream.
  steer: { mode: "stand", expr: "biggrin", tilt: -5, headTilt: -6, hold: () => H1(528, 410), hold2: () => HL(432, 410),
    post: (p) => {
      p.arc(480, 410, 46, 46, 0, 360, 5, INK);
      p.stroke([[480, 410], [480, 368]], 4, INK);
      p.stroke([[480, 410], [444, 436]], 4, INK);
      p.stroke([[480, 410], [516, 436]], 4, INK);
      p.dot(480, 410, 6, INK);
    } },
  // N25 mau punya rumah sendiri, mobil sendiri: both palms open
  // at waist height (170, 580)/(430, 580), the listing gesture,
  // left of / right of the torso, clear of the tiger, and above
  // the tabletop (FIX-WARUNG1: the first version at y 620 sat on
  // the table edge and read as two dots).
  listBoth: { mode: "stand", expr: "smile", tilt: -5, hold: () => HL(170, 580), hold2: () => H1(430, 580),
    post: (p, g) => { cup(p, [170, 580], g.u); cup(p, [430, 580], g.u); } },
  // N26 berangkat umrah sama keluarga: one palm raised in prayer
  // beside the head (460, 250, right of the head edge 418), hopeful
  // face (open dot eyes looking up + wide smile + raised brows),
  // chin up. FIX-WARUNG1: the first version clasped both hands low
  // at the belly (300, 700), below the warung tabletop, so the
  // prayer never read; the raised palm reads at a glance.
  pray: { mode: "stand", expr: "hopeful", tilt: -5, headTilt: -8, hold: () => H1(460, 250),
    post: (p, g) => cup(p, [460, 250], g.u) },
  // N28 jawabannya cuma punya banyak cicilan: hands in the pockets
  // (230, 600)/(370, 600), just above the tabletop so they peek
  // above the table edge at his waist (FIX-WARUNG1: the first
  // version at y 645 hid behind the table), but the face is
  // sheepish (sceptic forced smile, brows up), the punchline after
  // the big talk.
  pocketSheep: { mode: "stand", expr: "sheepish", tilt: -5, hold: () => HL(230, 600), hold2: () => H1(370, 600) },
  // N44 pinjol menelepon, teman-teman pergi: STANDING watch (the
  // sit watch pose reads as just a head peeking over the warung
  // table: a sit figure's shoulders sit below the tabletop, so
  // only the head shows; FIX-WARUNG1). Standing, surprised face,
  // torso turned toward the ringing phone on the table (tilt 5),
  // head up (headTilt -5), hands low at his sides (design y 820,
  // behind the table, out of the way); the KDM shirt reads fully.
  watchStand: { mode: "stand", expr: "surprised", tilt: 5, headTilt: -5, hold: () => HL(170, 820), hold2: () => H1(430, 820) },
  // ---- BLOK AKHIR poses (2026-12-10) ----
  // N36 "Ibunya sudah bosan mendengar janji.": Ujangkeju sits on the
  // kitchen chair, head bowed (headTilt 14), sad face, both hands
  // resting low at his sides (150, 900) / (450, 900), the watch-pose
  // porch pattern: outside the torso, so no KDM/SILIWANGI/tiger art
  // is covered and the hands read as planted on his knees. In SIT
  // mode the KDM row sits at y ~739, the hands at y 900 sit below
  // the torso bottom, clear of it.
  bowSit: { mode: "sit", expr: "sad", tilt: 6, headTilt: 14, hold: () => HL(150, 900), hold2: () => H1(450, 900) },
  // N36 ibu: standing at the kitchen door, tired and bored of the
  // promises (bored face: eyes down, sigh), head bowed a little
  // (headTilt 8). Right hand ON the hip (365, 600): the mirror of
  // the hipL spot (235, 600) on the other side, elbow out, resting
  // on the dress at the hip; the ibu wears the plain daster, no
  // chest art to cover. Left arm hangs free (no hold2). Daster
  // motif via the shared ibuDaster helper, the exact N39 pattern
  // (sash + 3 flowers).
  ibuHip: { mode: "stand", expr: "bored", tilt: 5, headTilt: 8, hold: () => H1(365, 600),
    post: (p, g) => {
      ibuDaster(p, g);
      // FIX-AKHIR1: the hold alone drew a dark hand dot at the hip;
      // a skin cup palm reads as a hand on the hip.
      cup(p, [365, 600], g.u);
    } },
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
    hold: def.hold?.(g, role, phase), hold2: def.hold2?.(g, role, phase), holdBehind: def.holdBehind,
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
