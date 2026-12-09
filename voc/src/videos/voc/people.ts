// CHARACTERS for VOC DAGANG ATAU MENJAJAH?: the people of the story, drawn from code.
// Every person is one bodyFront() call from toon.ts (the local copy of the
// old engine), with the pose mapped to old FrontOpts (mode / expr / tilt /
// headTilt / lookUp / point / openHands / hold / prop) and a small post-pass
// built ONLY from old primitives (gold coin, key, tricorne fold). Design
// space 600 x 1000, feet at y 975, like bodyFront in toon.ts, so a drawing
// fills ~85 percent of the canvas height and the cast.ts BODY billboard
// (600 x 1000 units, SU 0.00216) carries it at scale 1. Roles are story
// characters, never portraits of real people: PEJABAT VOC is GENERIC, never
// a likeness of Jan Pieterszoon Coen or any real person, and no name is ever
// shown on screen for him.
// Fill colours stay below the BloomEffect luminance threshold 0.55: pale
// skin and light blue are kept muted so nothing blooms into a glowing blob.
// Old cast design (wowo order 2026-12-08): round bean head, half-closed
// eyes, no nose, ink outline, volumed body, real hands. No Ujangkeju cast
// reuse: every outfit here is new for VOC.
// DEVIATION (engine limit, documented): toon.ts has no tricorne hat branch,
// so PEJABAT VOC wears the old "widebrim" hat in the outfit and people.ts
// draws the three-point tricorne fold over it in a post-pass. Stills QA
// judges whether the fold reads as a tricorne; if it does not, the fix is
// a tricorne branch in toon.ts, not a new outfit.
import { Pen, bodyFront, headBlob } from "./toon";
import type { Outfit, Expr as OldExpr, Prop } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const SKIN_MALUKU = "#B07A4A";
const SKIN_RAJA = "#9A6A3A";
const SKIN_PALE = "#E8C8A0";
const HAIR_DARK = "#1A1A1A";
const GOLD = "#C9A227";
const VOC_BLUE = "#2A3A5A";
const TRICORNE = "#1E1E24";

/** bodyFront geometry, replicated exactly (same formulas, same constants), so every
 *  post-pass coordinate lands on the body bodyFront actually drew: headBlob, torsoBot
 *  (with the march/stroll bob), chin, hc, crown, hipY, torso blob T, shoulders, hang
 *  hands. Verified numerically for seeds 11/23/37 in the Ujangkeju build (fix1e_workerA.md section 1d). */
type Geom = {
  W: number; HH: number; u: number; torsoBot: number; chin: number; hc: number; crown: number; hipY: number;
  Ta: number; Tb: number; tcx: number; tcy: number;
  sh: (side: number) => P2; hangHand: (side: number) => P2;
  pointHand: (point?: number) => P2; openHand: (side: number, k?: number) => P2;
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
  const pointHand = (point = 1): P2 => {
    const S = sh(1);
    return [tcx + 1.3 * Ta + 38 * u * point, S[1] - 0.5 * HH];
  };
  const openHand = (side: number, k = 1): P2 => {
    const S = sh(side);
    return [tcx + side * (1.4 * Ta + 20 * u * k), S[1] - 0.28 * HH * k];
  };
  return { W, HH, u, torsoBot, chin, hc, crown, hipY, Ta, Tb, tcx, tcy, sh, hangHand, pointHand, openHand };
};

export type RoleCfg = { outfit: Outfit; seed: number };
export const ROLES: Record<CharRole, RoleCfg> = {
  // PEDAGANG MALUKU (CHARACTER_BIBLE.md): warm brown skin, short black hair,
  // red cloth headband (old udeng), brown sarong, bare feet, red selendang
  // (old sash) over a bare chest read as brown cloth. Seed 31.
  pedagang: {
    outfit: { jacket: "#7A4A2A", pants: "#6B4A2A", boots: SKIN_MALUKU, skin: SKIN_MALUKU, hat: "udeng", hatCol: "#A03028",
      hair: HAIR_DARK, sash: "#A03028", noButtons: true },
    seed: 31,
  },
  // PEJABAT VOC (CHARACTER_BIBLE.md): GENERIC official, never a likeness of
  // any real person. Pale skin, dark blue coat with small gold VOC monogram
  // on the chest (old chestText), white trousers, black buckle shoes, black
  // widebrim hat + tricorne fold post-pass, thin moustache. Seed 41.
  pejabat: {
    outfit: { jacket: VOC_BLUE, pants: "#E8E0D0", boots: "#1A1A1A", skin: SKIN_PALE, hat: "widebrim", hatCol: TRICORNE,
      hair: "#4A3020", buttons: GOLD, chestText: "VOC", chestTextCol: GOLD, noButtons: true, moustache: "#4A3020" },
    seed: 41,
  },
  // RAJA MALUKU (CHARACTER_BIBLE.md): dark red robe with gold embroidery
  // (old sash + dress), small gold crown, gold necklace read as the sash,
  // stout build, seated at the treaty table. Seed 53.
  raja: {
    outfit: { jacket: "#7A2A2A", pants: "#3A2A1A", boots: "#2A1A10", skin: SKIN_RAJA, hat: "crown", sash: GOLD,
      dress: "#7A2A2A", moustache: HAIR_DARK, build: "stout" },
    seed: 53,
  },
  // PELAUT BELANDA (CHARACTER_BIBLE.md): background crew only. Pale skin,
  // white cloth cap, loose white shirt, brown vest (old sash), dark trousers.
  // Seed 67.
  pelaut: {
    outfit: { jacket: "#E8E0D0", pants: "#2E2A26", boots: "#4A3426", skin: SKIN_PALE, hat: "cap", cap: "#FFFFFF",
      hair: HAIR_DARK, sash: "#6B4A2A", noButtons: true },
    seed: 67,
  },
  // TENTARA VOC (CHARACTER_BIBLE.md): background row only, near-silhouette.
  // Same dark blue as the pejabat but no tricorne (cloth cap), long rifle
  // on the shoulder (old rifle). Seed 71.
  tentara: {
    outfit: { jacket: VOC_BLUE, pants: "#3A3A4A", boots: "#1A1A1A", skin: SKIN_PALE, hat: "cap", cap: VOC_BLUE,
      hair: HAIR_DARK, rifle: true, noButtons: true },
    seed: 71,
  },
};

type PoseExpr = "neutral" | "puzzled" | "smile" | "ask" | "stern" | "calm" | "sly" | "pleased";
const EXPR: Record<PoseExpr, { expr: OldExpr; lookUp?: number }> = {
  neutral: { expr: "neutral" },
  puzzled: { expr: "sceptic" },
  smile: { expr: "smile_closed" },
  ask: { expr: "nervous" },
  stern: { expr: "stern" },
  calm: { expr: "neutral" },
  sly: { expr: "scheming" },
  pleased: { expr: "smile" },
};

type PoseDef = {
  mode: "march" | "stroll" | "stand" | "sit" | "kneel";
  expr: PoseExpr; tilt?: number; headTilt?: number; point?: number; openHands?: number;
  hold?: (g: Geom, role: CharRole, phase: number) => { side: -1 | 1; at: [number, number] };
  prop?: Prop; lookUp?: number; blink?: boolean;
  post?: (p: Pen, g: Geom, role: CharRole, phase: number) => void;
};

const H1 = (x: number, y: number) => () => ({ side: 1 as const, at: [x, y] as [number, number] });

/** gold VOC coin in the open palm (S09): a gold disc with a darker ring,
 *  drawn at the hold hand.
 *  Round 1e: the old inner ellipse had a NULL fill, so the 3D coin stack
 *  behind the billboard showed through the coin's centre. Now the inner
 *  disc is solid darker gold, so the coin is opaque. Shrunk 26u -> 16u
 *  so it reads as a coin in the palm, not a dinner plate.
 *  Round 1f: the coin sat 45 canvas px ABOVE the hold hand (coinAt
 *  (380,515) vs hold (380,560)), so it floated on the chest with a dark
 *  blob behind it and no hand read as holding it (S09 QA). Now the coin
 *  is centred on the hand (380,545) with three fingertips (skin pale,
 *  ink outline) curving over its lower edge, so it reads as GRIPPED. */
const coinAt = (p: Pen, x: number, y: number, u: number) => {
  p.ell(x, y, 16 * u, 16 * u, GOLD, 3 * u);
  p.ell(x, y, 11 * u, 11 * u, "#B8901A", 2 * u);
  p.dot(x, y, 3 * u, "#7A5A10");
  // Three fingertips gripping the coin's lower edge (skin pale, ink rim).
  p.ell(x - 10 * u, y + 11 * u, 4 * u, 6 * u, SKIN_PALE, 2 * u);
  p.ell(x, y + 13 * u, 4 * u, 6 * u, SKIN_PALE, 2 * u);
  p.ell(x + 10 * u, y + 11 * u, 4 * u, 6 * u, SKIN_PALE, 2 * u);
};

/** big iron key in the hand (S12): bow + shaft + two teeth, gold-dark.
 *  Batch 1b: kunci dibuat EMAS (dulu abu gelap #3A3A3A, tidak terbaca
 *  di atas jas biru gelap pejabat).
 *  Round 1c: kunci diperbesar (bow 12 ke 15, shaft 52 ke 65) supaya
 *  terbaca sebagai kunci, bukan blob oranye. */
const keyAt = (p: Pen, x: number, y: number, u: number) => {
  p.ell(x, y, 15 * u, 15 * u, GOLD, 3 * u);
  p.stroke([[x + 12 * u, y + 5 * u], [x + 65 * u, y + 22 * u]], 7 * u, GOLD);
  p.stroke([[x + 52 * u, y + 17 * u], [x + 52 * u, y + 32 * u]], 5 * u, GOLD);
  p.stroke([[x + 62 * u, y + 20 * u], [x + 62 * u, y + 34 * u]], 5 * u, GOLD);
};

const POSE: Record<CharPose, PoseDef> = {
  // S05 pedagang welcomes the arriving ships, both hands open.
  greet: { mode: "stand", expr: "smile", tilt: -3, headTilt: -6, openHands: 0.7 },
  // S20 pedagang looks at the camera and shrugs: may a company have an army?
  // S20 pedagang asks (shrugs, open hands). Round 1e: the old expr
  // "ask" maps to "nervous" (toon.ts FACE: eye ["small","small"]), so
  // the pedagang had two dot eyes. Now "puzzled" -> "sceptic" (lid eyes,
  // half-closed), matching the old-law look.
  ask: { mode: "stand", expr: "puzzled", tilt: 0, headTilt: -10, openHands: 1 },
  // S08 pejabat signs the treaty, STANDING behind the table, stern and
  // focused. Round 1d (re-stage, wowo "ini kenapa nembus meja"): mode was
  // "sit", so the tabletop (y 0.87) cut the seated figure (chin 0.63,
  // crown 1.11) at 51% of face height. Standing (chin 1.20, crown 1.69)
  // the table sits at waist level. Hold raised (360,660) -> (360,490):
  // hand world y 0.68 -> 1.05, resting ON the top document (top y 1.025)
  // instead of hidden behind the slab / inside the paper stack.
  sign: { mode: "stand", expr: "stern", tilt: 8, headTilt: 10, hold: H1(430, 520), prop: "form" },
  // S08 raja signs the treaty, STANDING behind the table, calm and
  // diplomatic. Same 1d re-stage as "sign": sit -> stand, hold
  // (250,660) -> (250,490) so his hand rests on his document.
  signSit: { mode: "stand", expr: "calm", tilt: -5, headTilt: 6, hold: H1(250, 490), prop: "form" },
  // S09 pejabat holds a gold VOC coin up in his open palm, sly smile.
  // Round 1e: the old hold (330,560) put the big drawn coin dead centre
  // over the middle 3D coin stack. Hold + coin moved right and up
  // (hold (380,560), coin (380,515)) so the coin sits above the hand,
  // clear of both 3D stacks (now at +-0.45, world.ts).
  coin: { mode: "stand", expr: "sly", tilt: 3, headTilt: -4, hold: H1(380, 560),
    post: (p, g) => coinAt(p, 380, 545, g.u) },
  // S12 pejabat locks the spice chest, sly, big key in hand.
  // Round 1e: the old keyAt (360,540) put the key's BOW exactly on the
  // hold hand (360,540), so the bow hid the hand and the key floated
  // beside the arm. Now the key sits at (300,520): the bow is left of
  // the hand and the SHAFT passes through the hand (360,540), so the
  // hand visibly grips the shaft.
  lock: { mode: "stand", expr: "sly", tilt: 5, headTilt: -4, hold: H1(360, 540),
    post: (p, g) => keyAt(p, 300, 520, g.u) },
  // S18 pejabat presses the 1800 government stamp, stern and focused.
  // Tangan terangkat ke depan (hold di 330,470); stempel 3D di world.ts
  // diposisikan di tangan ini (update S18), bukan di tengah meja.
  // Round 1d: hold dinaikkan (330,560) -> (330,470): tangan dunia y
  // 0.90 -> 1.09, DI ATAS tumpukan dokumen teratas (y 1.025), jadi
  // tangan + stempel terbaca, bukan tersembunyi di balik kertas.
  stamp: { mode: "stand", expr: "stern", tilt: 6, headTilt: 8, hold: H1(330, 470) },
  // S10 pelaut stands on deck; S20 pejabat stands before his soldiers.
  stand: { mode: "stand", expr: "stern", tilt: 0, headTilt: 0 },
  // S05 pelaut hauls the sail rope, right arm reaching up.
  haul: { mode: "stand", expr: "neutral", tilt: 6, headTilt: -8, hold: H1(400, 380) },
  // S05 pelaut carries a pepper sack on his shoulder (old bags prop).
  carry: { mode: "march", expr: "neutral", tilt: 4, prop: "bags" },
  // S02/S20 tentara march in a row, rifle on the shoulder (outfit rifle).
  march: { mode: "march", expr: "neutral", tilt: 0 },
};

/** three-point tricorne fold over the pejabat widebrim hat (see the header
 *  note): a shallow M-shaped brim in tricorne black, drawn after bodyFront
 *  with p.rot cleared, so it lands in absolute canvas units. */
const tricorneFold = (p: Pen, g: Geom) => {
  const cy = g.crown;
  p.rot = null;
  p.poly([[205, cy + 30], [240, cy - 6], [300, cy + 14], [360, cy - 6], [395, cy + 30],
    [360, cy + 34], [300, cy + 26], [240, cy + 34]], TRICORNE, 3);
};

/** one person: role + pose + phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs). */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose, phase = 0) => {
  const cfg = ROLES[role];
  const def = POSE[pose];
  const ex = EXPR[def.expr];
  const tilt = def.tilt ?? 0, headTilt = def.headTilt ?? 0;
  const g = geom(cfg.seed, def.mode, phase, 0);
  bodyFront(p, cfg.outfit, {
    phase, expr: ex.expr, mode: def.mode, lookUp: ex.lookUp ?? 0, blink: def.blink ?? false,
    tilt, headTilt, point: def.point, openHands: def.openHands, prop: def.prop ?? null,
    hold: def.hold?.(g, role, phase), facing: 0, seed: cfg.seed,
  });
  p.rot = null;
  if (role === "pejabat") tricorneFold(p, g);
  def.post?.(p, g, role, phase);
};
