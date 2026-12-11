// CHARACTERS for NAGARAKRETAGAMA: KITAB MAJAPAHIT HAMPIR TERBAKAR DI LOMBOK 1894.
// The people of the story, drawn from code. Every person is one bodyFront()
// call from toon.ts (the local copy of the old engine), with the pose mapped
// to old FrontOpts (mode / expr / tilt / headTilt / lookUp / point /
// openHands / hold / hold2 / prop) and a small post-pass built ONLY from old
// primitives. Design space 600 x 1000, feet at y 975, like
// bodyFront in toon.ts, so a drawing fills ~85 percent of the canvas height
// and the cast.ts BODY billboard (600 x 1000 units, SU 0.00216) carries it
// at scale 1. Roles are story characters, never portraits of real people:
// BRANDES, PRAPANCA and ARTHA are GENERIC, never a likeness of a real
// historical person, and no name is ever shown on screen for them; the
// names live only in the VO. Fill colours stay below the BloomEffect
// luminance threshold 0.55 where possible: pale skin and the white shirt
// are kept muted so nothing blooms into a glowing blob.
// Old cast design: round bean head, half-closed eyes, no nose, ink outline,
// volumed body, real hands. Poses: write (seated, both hands reaching to
// the low desk, alternating bob), run (old run mode, 12 deg forward lean,
// high knee), carry (bags prop draws a lontar stack), stand, march, lift
// (right arm points up, the 3D lontar sits at the pointing hand).
import { Pen, bodyFront, headBlob } from "./toon";
import type { Outfit, Expr as OldExpr, Prop } from "./toon";
import { CharPose, CharRole } from "./story";

type P2 = [number, number];

const SKIN_JAWA = "#9A6A3A";
const SKIN_BALI = "#8A5A32";
const SKIN_PALE = "#D8B898";
const HAIR_DARK = "#1A1A1A";
const GOLD = "#C9A227";

/** bodyFront geometry, replicated exactly (same formulas, same constants), so every
 *  post-pass coordinate lands on the body bodyFront actually drew: headBlob, torsoBot
 *  (with the march/stroll/run bob), chin, hc, crown, hipY, torso blob T, shoulders, hang
 *  hands. Verified numerically for seeds 11/23/37 in the Ujangkeju build (fix1e_workerA.md section 1d). */
type Geom = {
  W: number; HH: number; u: number; torsoBot: number; chin: number; hc: number; crown: number; hipY: number;
  Ta: number; Tb: number; tcx: number; tcy: number;
  sh: (side: number) => P2; hangHand: (side: number) => P2;
  pointHand: (point?: number) => P2; openHand: (side: number, k?: number) => P2;
};
const geom = (seed: number, mode: "march" | "stroll" | "stand" | "sit" | "kneel" | "run", phase: number, facing = 0): Geom => {
  const H = headBlob(seed, 118, facing);
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975;
  const tall = (1 + 1.1 + 1.4) * HH;
  const bob = (mode === "march" ? 0.025 : mode === "run" ? 0.035 : mode === "stroll" ? 0.015 : 0) * tall * Math.cos(2 * 2 * Math.PI * phase);
  const torsoBot = (mode === "sit" ? sole - 0.2 * HH : mode === "kneel" ? sole - 0.5 * 1.4 * HH : sole - 1.4 * HH) + bob;
  const chin = torsoBot - 1.1 * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const Ta = ((0.8 / 2) * W) / 1.06, Tb = 0.5 * (torsoBot - (chin - 0.25 * HH));
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - Tb;
  const sw = mode === "march" || mode === "stroll" || mode === "run" ? Math.sin(2 * Math.PI * phase) : 0;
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
  // PRAPANCA (CHARACTER_BIBLE.md): GENERIC 14th-century Javanese court
  // writer, never a likeness of Mpu Prapanca, no name on screen. Dark
  // brown batik cloth, gold selendang, dark batik ikat kepala, no crown
  // (he is a writer, not a king), Javanese brown skin. Seed 53.
  prapanca: {
    outfit: { jacket: "#5A3A1A", pants: "#3A2A1A", boots: "#2A1A10", skin: SKIN_JAWA, hat: "udeng", hatCol: "#2A1A10",
      sash: GOLD, noButtons: true },
    seed: 53,
  },
  // BRANDES (CHARACTER_BIBLE.md): GENERIC Dutch scholar 1894, never a
  // likeness of J. L. A. Brandes, no name on screen. White tropical hat,
  // white shirt, khaki trousers, brown shoes, light brown vest, pale
  // skin, thin moustache. No military uniform: he is a scholar, not a
  // soldier. Seed 41.
  brandes: {
    outfit: { jacket: "#E8E0C8", pants: "#A89878", boots: "#4A3426", skin: SKIN_PALE, hat: "widebrim", hatCol: "#E8E0C8",
      sash: "#8A6A3A", moustache: "#6A4A2A", noButtons: true },
    seed: 41,
  },
  // ARTHA (CHARACTER_BIBLE.md): GENERIC 18th-century Balinese copyist,
  // never a likeness of Artha Pamasah, no name on screen. White and
  // light brown cloth, yellow selendang, white udeng, Balinese brown
  // skin. No excess gold jewellery. Seed 47.
  artha: {
    outfit: { jacket: "#E8D8B8", pants: "#7A5A2A", boots: "#4A3426", skin: SKIN_BALI, hat: "udeng", hatCol: "#E8E0D0",
      sash: "#D8A828", noButtons: true },
    seed: 47,
  },
  // KNIL (CHARACTER_BIBLE.md): 2-3 GENERIC background soldiers, no names,
  // never a face close-up (always medium or wide). Dark tropical
  // uniform, tropical hat, rifle on the shoulder, black shoes. Seed 71.
  knil: {
    outfit: { jacket: "#3A4A3A", pants: "#2E3A2E", boots: "#1A1A1A", skin: "#C99067", hat: "widebrim", hatCol: "#2E3A2E",
      rifle: true, noButtons: true },
    seed: 71,
  },
  // PENJAGA PURI (CHARACTER_BIBLE.md): one GENERIC palace guard of
  // Cakranegara. Dark batik cloth, ikat kepala, dark red selendang,
  // Lombok brown skin. No firearm, only a guard staff (a 3D prop in
  // world.ts, S03). Seed 61.
  penjaga: {
    outfit: { jacket: "#4A2A1A", pants: "#2E2A26", boots: "#2A1A10", skin: SKIN_BALI, hat: "udeng", hatCol: "#2A1A10",
      sash: "#7A2A2A", noButtons: true },
    seed: 61,
  },
  // RAJA MAJAPAHIT (CHARACTER_BIBLE.md): one GENERIC king for the S15
  // ceremony, never a likeness of any real person, no name on screen,
  // no king name in the VO for this shot. Dark red robe, gold
  // selendang, small gold crown, moustache, stout build. Seed 57.
  raja: {
    outfit: { jacket: "#7A2A2A", pants: "#3A2A1A", boots: "#2A1A10", skin: SKIN_JAWA, hat: "crown", sash: GOLD,
      dress: "#7A2A2A", moustache: HAIR_DARK, build: "stout" },
    seed: 57,
  },
  // PUSTAKAWAN (CHARACTER_BIBLE.md): one GENERIC modern librarian of the
  // National Library. Modern dark blue batik shirt, dark trousers, no
  // hat, Indonesian skin. No name badge, no institution logo on screen.
  // Seed 31.
  pustakawan: {
    outfit: { jacket: "#2A3A5A", pants: "#1A2433", boots: "#1A1A1A", skin: SKIN_JAWA, hat: "hair",
      hair: HAIR_DARK, noButtons: true },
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
  mode: "march" | "stroll" | "stand" | "sit" | "kneel" | "run";
  expr: PoseExpr; tilt?: number; headTilt?: number; point?: number; openHands?: number;
  hold?: (g: Geom, role: CharRole, phase: number) => { side: -1 | 1; at: [number, number] };
  hold2?: (g: Geom, role: CharRole, phase: number) => { side: -1 | 1; at: [number, number] };
  prop?: Prop; lookUp?: number; blink?: boolean;
  post?: (p: Pen, g: Geom, role: CharRole, phase: number) => void;
};

const POSE: Record<CharPose, PoseDef> = {
  // S10 Prapanca writes, S13 Artha copies: seated on the floor at a low
  // desk (sit mode), head bowed, both hands reaching forward-down to the
  // desk, alternating a few canvas units with the phase so the copying
  // hand moves slowly and repeatedly, never in big gestures. The desk,
  // the lontar leaf and the lamp are 3D props in world.ts.
  write: {
    mode: "sit", expr: "neutral", tilt: 2, headTilt: 12,
    // Round 2: hands brought inward (+/-0.55 x Ta, over the leaf) and
    // down to torsoBot - 0.18 x HH, resting on the desk top (batch 2
    // they sat at +/-1.15 x Ta, torsoBot - 0.5 x HH, two dark balls at
    // the waist, well above the desk, so nobody read as writing).
    hold: (g, _role, phase) => ({ side: 1, at: [g.tcx + 0.55 * g.Ta, g.torsoBot - 0.18 * g.HH + Math.sin(phase * Math.PI * 2) * 3] }),
    hold2: (g, _role, phase) => ({ side: -1, at: [g.tcx - 0.55 * g.Ta, g.torsoBot - 0.18 * g.HH - Math.sin(phase * Math.PI * 2) * 3] }),
    post: (p, g, _role, phase) => {
      // a short reed pen in the right hand, tip on the leaf. Round 3:
      // cream (was dark #3A2A1A, invisible on the dark hand and brown
      // desk), thicker (width 6) and longer (~50 units). Batch 3 the pen
      // read only as a thin scratch; the leaf now also carries ink lines
      // (world.ts deskGroup / workLeaf) so the writing reads.
      const hx = g.tcx + 0.55 * g.Ta, hy = g.torsoBot - 0.18 * g.HH + Math.sin(phase * Math.PI * 2) * 3;
      p.stroke([[hx + 8, hy - 36], [hx - 16, hy + 10]], 6, "#E8D8A8");
      p.dot(hx - 16, hy + 10, 4, "#2A1A10");
    },
  },
  // S04 penjaga flees, S05/S06 Brandes runs to the library: old run mode
  // (12 deg forward lean, high knee), stern and focused.
  run: { mode: "run", expr: "stern", tilt: 7 }, // batch 7: forward lean so run reads at mid-frame
  // S07/S08 Brandes carries the lontar stack (the bags prop draws a
  // lontar leaf stack in the hand, toon.ts fix round 1, never groceries).
  carry: { mode: "march", expr: "neutral", tilt: 4, prop: "bags" },
  // S03 penjaga stands at the gate, S07 KNIL stand at the door, S10 raja
  // stands in the background, S14 Artha stands by the finished copy,
  // S16 raja stands at the ceremony, S19 pustakawan stands by the etalase.
  stand: { mode: "stand", expr: "stern", tilt: 0, headTilt: 0 },
  // S03 KNIL march into the courtyard.
  march: { mode: "march", expr: "neutral", tilt: 0 },
  // S09/S17 Brandes lifts one lontar to the light: right arm points up,
  // calm. The spear is NOT drawn; the 3D lontar prop in world.ts sits at
  // the pointing hand (geom.pointHand), so it reads as held, not pasted.
  lift: { mode: "stand", expr: "calm", tilt: 2, headTilt: -8, point: 1 },
  // S19 pustakawan welcomes the visitor to the etalase: both hands open
  // at shoulder height, calm.
  welcome: { mode: "stand", expr: "calm", tilt: 0, openHands: 1 },
};

/** one person: role + pose + phase. Design space 600 x 1000, feet y 975.
 *  phase 0..1 drives walk steps (legs) and the write-hand bob. */
export const drawPerson = (p: Pen, role: CharRole, pose: CharPose, phase = 0) => {
  const cfg = ROLES[role];
  const def = POSE[pose];
  const ex = EXPR[def.expr];
  const tilt = def.tilt ?? 0, headTilt = def.headTilt ?? 0;
  const g = geom(cfg.seed, def.mode, phase, 0);
  bodyFront(p, cfg.outfit, {
    phase, expr: ex.expr, mode: def.mode, lookUp: ex.lookUp ?? 0, blink: def.blink ?? false,
    tilt, headTilt, point: def.point, openHands: def.openHands, prop: def.prop ?? null,
    hold: def.hold?.(g, role, phase), hold2: def.hold2?.(g, role, phase), facing: 0, seed: cfg.seed,
  });
  p.rot = null;
  def.post?.(p, g, role, phase);
};
