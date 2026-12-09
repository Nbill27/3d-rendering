// CHARACTERS for BLAMBANGAN: 80.000 JADI 8.000, KERAJAAN APA YANG LENYAP?
// The people of the story, drawn from code. Every person is one bodyFront()
// call from toon.ts (the local copy of the old engine), with the pose mapped
// to old FrontOpts (mode / expr / tilt / headTilt / lookUp / point /
// openHands / hold / prop) and a small post-pass built ONLY from old
// primitives (tricorne fold). Design space 600 x 1000, feet at y 975, like
// bodyFront in toon.ts, so a drawing fills ~85 percent of the canvas height
// and the cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries it
// at scale 1. Roles are story characters, never portraits of real people:
// RAJA BLAMBANGAN (Tawang Alun) is GENERIC, never a likeness of a real
// historical person, and no name is ever shown on screen for him; SULTAN
// covers both the Demak sultan (Trenggana) and the Mataram sultan as one
// generic sultan figure, never a likeness, no name on screen.
// Fill colours stay below the BloomEffect luminance threshold 0.55: pale
// skin and light blue are kept muted so nothing blooms into a glowing blob.
// Old cast design: round bean head, half-closed eyes, no nose, ink outline,
// volumed body, real hands. The PRAJURIT BLAMBANGAN outfit reuses the old
// PRAJURIT_JAWA outfit from toon.ts (helm, sword, gold sash); the PEJABAT
// VOC and TENTARA VOC outfits are copied verbatim from the VOC build.
import { Pen, bodyFront, headBlob } from "./toon";
import type { Outfit, Expr as OldExpr, Prop } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const SKIN_JAWA = "#9A6A3A";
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
  // RAJA BLAMBANGAN (CHARACTER_BIBLE.md): GENERIC Hindu king, never a
  // likeness of Tawang Alun or any real person. Dark red robe with gold
  // embroidery (old sash + dress), small gold crown, stout build, calm
  // and defiant. Seed 53 (same outfit as the VOC raja: one generic king).
  raja: {
    outfit: { jacket: "#7A2A2A", pants: "#3A2A1A", boots: "#2A1A10", skin: SKIN_JAWA, hat: "crown", sash: GOLD,
      dress: "#7A2A2A", moustache: HAIR_DARK, build: "stout" },
    seed: 53,
  },
  // PRAJURIT BLAMBANGAN (CHARACTER_BIBLE.md): the old PRAJURIT_JAWA outfit
  // from toon.ts (helm, sword, gold sash, brown jacket), a Javanese warrior
  // of the Hindu court. Seed 61.
  prajurit: {
    outfit: { jacket: "#7A4A1A", pants: "#2E2A26", boots: "#2A1A10", skin: SKIN_JAWA, hat: "helm", sword: true, sash: "#D9A441" },
    seed: 61,
  },
  // SULTAN (CHARACTER_BIBLE.md): GENERIC sultan figure for both the Demak
  // sultan (Trenggana) and the Mataram sultan, never a likeness of any real
  // person, no name on screen. Dark green robe, green sorban turban, gold
  // sash, moustache, stern. Seed 47.
  sultan: {
    outfit: { jacket: "#2A5A3A", pants: "#1A2A1A", boots: "#1A1A10", skin: SKIN_JAWA, hat: "sorban", hatCol: "#2A5A2A",
      sash: GOLD, moustache: HAIR_DARK, build: "stout" },
    seed: 47,
  },
  // PEJABAT VOC (CHARACTER_BIBLE.md): copied verbatim from the VOC build.
  // GENERIC official, never a likeness of any real person. Pale skin, dark
  // blue coat with small gold VOC monogram on the chest, white trousers,
  // black buckle shoes, black widebrim hat + tricorne fold post-pass, thin
  // moustache. Seed 41.
  pejabat: {
    outfit: { jacket: VOC_BLUE, pants: "#E8E0D0", boots: "#1A1A1A", skin: SKIN_PALE, hat: "widebrim", hatCol: TRICORNE,
      hair: "#4A3020", buttons: GOLD, chestText: "VOC", chestTextCol: GOLD, noButtons: true, moustache: "#4A3020" },
    seed: 41,
  },
  // TENTARA VOC (CHARACTER_BIBLE.md): copied verbatim from the VOC build.
  // Background row only, near-silhouette. Same dark blue as the pejabat but
  // no tricorne (cloth cap), long rifle on the shoulder (old rifle). Seed 71.
  tentara: {
    outfit: { jacket: VOC_BLUE, pants: "#3A3A4A", boots: "#1A1A1A", skin: SKIN_PALE, hat: "cap", cap: VOC_BLUE,
      hair: HAIR_DARK, rifle: true, noButtons: true },
    seed: 71,
  },
  // PANGERAN BLAMBANGAN (fix 1b, S11): the young crown prince, taken
  // captive by Mataram. He must NOT read as another prajurit: no helm
  // (dark hair, hat "hair"), no sword, ochre-gold jacket, gold sash,
  // slimmer build than the stout raja. Seed 37.
  pangeran: {
    outfit: { jacket: "#8A5A1A", pants: "#2E2A26", boots: "#2A1A10", skin: SKIN_JAWA, hat: "hair",
      hair: HAIR_DARK, sash: GOLD, noButtons: true },
    seed: 37,
  },
  // PENJAGA BALI (fix 1b, S07): the Balinese guard pressing from the
  // east. Cream-white jacket, gold udeng, red sash, no sword (a guard's
  // spear is a 3D prop, not drawn). Seed 29.
  bali: {
    outfit: { jacket: "#C8B898", pants: "#3A2A1A", boots: "#2A1A10", skin: SKIN_JAWA, hat: "udeng", hatCol: "#C9A227",
      sash: "#A03028", noButtons: true },
    seed: 29,
  },
  // RAKYAT BANYUWANGI (CHARACTER_BIBLE.md): a villager of the east tip,
  // warm brown skin, green udeng headcloth, green-brown sarong, bare feet,
  // red selendang over a brown jacket. Seed 31.
  rakyat: {
    outfit: { jacket: "#5A6A3A", pants: "#4A5A2A", boots: SKIN_JAWA, skin: SKIN_JAWA, hat: "udeng", hatCol: "#3A6A3A",
      hair: HAIR_DARK, sash: "#A03028", noButtons: true },
    seed: 31,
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

const POSE: Record<CharPose, PoseDef> = {
  // S04 raja greets, S05/S20 rakyat greets: both hands open, warm.
  greet: { mode: "stand", expr: "smile", tilt: -3, headTilt: -6, openHands: 0.7 },
  // S23 rakyat looks at the camera and shrugs: victory or tragedy?
  // "puzzled" -> "sceptic" (lid eyes, half-closed), matching the old-law look.
  ask: { mode: "stand", expr: "puzzled", tilt: 0, headTilt: -10, openHands: 1 },
  // S06/S07/S12/S13 raja stands defiant; S05 prajurit stands guard;
  // S08 sultan stands before the fort; S14/S15 pejabat stands.
  stand: { mode: "stand", expr: "stern", tilt: 0, headTilt: 0 },
  // S10 prajurit carries the royal bundle on his shoulder (old bags prop).
  carry: { mode: "march", expr: "neutral", tilt: 4, prop: "bags" },
  // S09/S11/S14/S15/S16/S17 soldiers and columns march.
  march: { mode: "march", expr: "neutral", tilt: 0 },
  // S03/S08/S16/S17 prajurit fights: right arm points up, stern.
  // The spear itself is a 3D prop in world.ts, positioned at the
  // pointing hand, so it reads as held, not pasted.
  fight: { mode: "stand", expr: "stern", tilt: 4, headTilt: -6, point: 1 },
  // S13 SULTAN MATARAM sits stern on the throne (fix 1b): mode "sit"
  // draws real seated legs (toon.ts sit branch, feet at the sole), the
  // arms rest on the thighs, the sword is hidden while seated.
  sit: { mode: "sit", expr: "stern", tilt: 0, headTilt: 0 },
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
