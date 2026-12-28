// rig.ts - part-rigged 2D character animation for Hewan Mematikan gaya normal.
// Implements the Antasari-proven character animation spec: jointed cutout parts in a
// three.js group hierarchy, billboard only at the root, every pose a
// pure deterministic function of (frame, seed). No Math.random, no
// accumulated state, so parallel render chunks stay consistent.
// Amplitudes follow the spec minimums, quoted at 800 px displayed
// character height; internal units are fractions of character height.
//
// SPRITE PARTS: geometry below is copied from the real
// assets/MANIFEST_2D.json (build_2d_assets.py, assembly canvas
// 800x1200, supersample 2x). All 11 characters share one standing
// geometry; all cast standing geometry.
// Parts per character: legUpperL/R, legLowerL/R, armUpperL/R,
// armLowerL/R, torso, head, eyelid. Hands are drawn into armLower,
// feet into legLower, brows into head; handL/handR and footL/footR
// joints still exist for prop attach and pose math. The single
// eyelid overlay covers both eyes, hidden in neutral pose and shown
// for the blink (120 to 180 ms).
//   load path: public/main-assets/<CHAR>_<part>.png
//     e.g. main-assets/CHAR_ARKEOLOG_head.png
//   source on disk: assets/parts_2d/<CHAR>/<part>.png, flatten-copy
//     into remotion/public/main-assets/ before push (see sourceFile).
//   pivot: [x, y] normalised from top-left of the part image
//     (manifest pivot_normalized), the joint the part rotates around.
// Hand props (keris, tombak) attach to the
// handL/handR groups, never drawn into the torso sprite (double-prop
// lesson). Mouth never follows narration.
import * as THREE from "three";
import { staticFile } from "remotion";

// ------------------------------------------------------------------ types
export type JointName =
  | "hips" | "torso" | "head" | "brow" | "eyelid"
  | "armUpperL" | "armLowerL" | "handL"
  | "armUpperR" | "armLowerR" | "handR"
  | "legUpperL" | "legLowerL" | "footL"
  | "legUpperR" | "legLowerR" | "footR";
export type PartName =
  | "head" | "eyelid" | "torso"
  | "armUpperL" | "armLowerL" | "armUpperR" | "armLowerR"
  | "legUpperL" | "legLowerL" | "legUpperR" | "legLowerR";
export type CharId =
  | "CHAR_NELAYAN" | "CHAR_WARGA" | "CHAR_ANAK_RUMAH";

export type SpritePartMeta = {
  file: string; // flat name under public/main-assets/
  sourceFile: string; // path in assets/ as generated
  w: number;
  h: number;
  pivot: [number, number];
};

// Part geometry from MANIFEST_2D.json. size and at are fractions of
// character height (assembly px / 1200); at is the joint offset from
// its parent joint, derived from pivot_assembly coordinates.
export type PartGeometry = {
  size: [number, number]; at: [number, number]; z: number;
  w: number; h: number; pivot: [number, number];
};
const STAND_GEOMETRY: Record<PartName, PartGeometry> = {
  legUpperL: { size: [0.1633, 0.21], at: [-0.0533, 0], z: 0.010, w: 196, h: 252, pivot: [0.5, 0.1984] },
  legUpperR: { size: [0.1633, 0.21], at: [0.0533, 0], z: 0.011, w: 196, h: 252, pivot: [0.5, 0.1984] },
  legLowerL: { size: [0.165, 0.1933], at: [-0.0083, -0.12], z: 0.012, w: 198, h: 232, pivot: [0.4949, 0.2414] },
  legLowerR: { size: [0.165, 0.1933], at: [0.0083, -0.12], z: 0.013, w: 198, h: 232, pivot: [0.5051, 0.2414] },
  armUpperL: { size: [0.18, 0.2433], at: [-0.11, 0.19], z: 0.034, w: 216, h: 292, pivot: [0.6574, 0.2192] },
  armUpperR: { size: [0.18, 0.2433], at: [0.11, 0.19], z: 0.035, w: 216, h: 292, pivot: [0.3426, 0.2192] },
  armLowerL: { size: [0.1883, 0.26], at: [-0.0533, -0.125], z: 0.036, w: 226, h: 312, pivot: [0.4956, 0.2115] },
  armLowerR: { size: [0.1883, 0.26], at: [0.0533, -0.125], z: 0.037, w: 226, h: 312, pivot: [0.5044, 0.2115] },
  torso: { size: [0.32, 0.31], at: [0, 0.0017], z: 0.030, w: 384, h: 372, pivot: [0.5, 0.8495] },
  head: { size: [0.5467, 0.5767], at: [0, 0.2167], z: 0.040, w: 656, h: 692, pivot: [0.5, 0.8382] },
  eyelid: { size: [0.28, 0.0983], at: [0, 0.1717], z: 0.041, w: 336, h: 118, pivot: [0.5, 0.4915] },
};
export const geometryFor = (): Record<PartName, PartGeometry> => STAND_GEOMETRY;
// Joint offsets for joints without their own part plane.
export const JOINT_AT: Record<string, [number, number]> = {
  handL: [-0.0133, -0.1167], handR: [0.0133, -0.1167],
  footL: [-0.005, -0.0983], footR: [0.005, -0.0983], brow: [0, 0.21],
};
export const HIPS_Y = 0.2983; // standing hips joint, feet near y=0
export const HIPS_Y_SEATED = 0.2733;

const partMeta = (char: CharId, part: PartName): SpritePartMeta => {
  const geo = geometryFor()[part];
  return {
    file: `${char}_${part}.png`,
    sourceFile: `parts_2d/${char}/${part}.png`,
    w: geo.w, h: geo.h, pivot: geo.pivot,
  };
};
const allParts = (char: CharId): Record<PartName, SpritePartMeta> => {
  const out = {} as Record<PartName, SpritePartMeta>;
  for (const part of Object.keys(geometryFor()) as PartName[]) out[part] = partMeta(char, part);
  return out;
};
export const CHAR_IDS: CharId[] = [
  "CHAR_NELAYAN", "CHAR_WARGA", "CHAR_ANAK_RUMAH",
];
export const SPRITE_PARTS: Record<CharId, Record<PartName, SpritePartMeta>> =
  Object.fromEntries(CHAR_IDS.map((c) => [c, allParts(c)])) as Record<CharId, Record<PartName, SpritePartMeta>>;

// Spec amplitudes (CHARACTER_ANIMATION_SPEC section 3), exported so QC
// and storyboard code quote the same numbers the rig uses.
export const ANIM_SPEC = {
  breathScaleY: 0.02, // torso scale 2 percent (spec 1.5 to 2.5)
  breathPeriodS: 2.8, // spec 2.4 to 3.2, seed-shifted per character
  shoulderRise: 0.010, // 8 px at 800 px height (spec 6 to 10)
  headLagS: 0.1,
  blinkCloseS: 0.15, // spec 120 to 180 ms
  headTurnDeg: 6, // spec 4 to 8
  headShiftX: 0.017, // about 14 px at 800 (spec 10 to 18)
  walkHipDeg: 22, // spec 18 to 26
  walkKneeDeg: 28, // spec 20 to 35
  walkArmDeg: 15, // spec 12 to 18, opposite phase
  walkBob: 0.020, // 16 px at 800 (spec 12 to 20), twice per cycle
  runHipDeg: 35, // spec 30 to 40
  runLeanDeg: 10, // spec 8 to 12
  orateSwingDeg: 30, // spec 15 to 30 at shoulder and elbow
  coughJerkX: 0.013, // about 10 px at 800 (spec 8 to 12)
  bowHeadDeg: 12, // spec 10 to 14
} as const;

// ------------------------------------------------------------------ pose
export type JointPose = { rot?: number; x?: number; y?: number; sy?: number };
export type Pose = Partial<Record<JointName, JointPose>> & { rootY?: number };
const D2R = Math.PI / 180;
export const easeInOut = (u: number) => u * u * (3 - 2 * u);
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// Deterministic hash for seed variation, no Math.random anywhere.
export const hash01 = (seed: number, n: number) => {
  let s = (seed * 374761393 + n * 668265263) >>> 0;
  s = (s ^ (s >> 13)) >>> 0;
  s = Math.imul(s, 1274126177) >>> 0;
  return ((s ^ (s >> 16)) >>> 0) / 4294967295;
};
const jp = (pose: Pose, joint: JointName): Required<JointPose> => ({
  rot: pose[joint]?.rot ?? 0, x: pose[joint]?.x ?? 0,
  y: pose[joint]?.y ?? 0, sy: pose[joint]?.sy ?? 1,
});
export function blendPose(a: Pose, b: Pose, u: number): Pose {
  const k = easeInOut(clamp01(u));
  const out: Pose = { rootY: (a.rootY ?? 0) + ((b.rootY ?? 0) - (a.rootY ?? 0)) * k };
  const joints = new Set<JointName>([
    ...(Object.keys(a) as JointName[]), ...(Object.keys(b) as JointName[]),
  ]);
  joints.delete("rootY" as JointName);
  for (const j of joints) {
    const pa = jp(a, j), pb = jp(b, j);
    out[j] = {
      rot: pa.rot + (pb.rot - pa.rot) * k,
      x: pa.x + (pb.x - pa.x) * k,
      y: pa.y + (pb.y - pa.y) * k,
      sy: pa.sy + (pb.sy - pa.sy) * k,
    };
  }
  return out;
}
// Add a layer pose on top of a base pose (rotations and offsets sum,
// scale multiplies). Idle, locomotion, gesture, reaction stack this way.
export function addPose(base: Pose, layer: Pose, weight = 1): Pose {
  const out: Pose = { ...base, rootY: (base.rootY ?? 0) + (layer.rootY ?? 0) * weight };
  for (const j of Object.keys(layer) as JointName[]) {
    if (j === ("rootY" as JointName)) continue;
    const pb = jp(base, j), pl = jp(layer, j);
    out[j] = {
      rot: pb.rot + pl.rot * weight,
      x: pb.x + pl.x * weight,
      y: pb.y + pl.y * weight,
      sy: pb.sy * (1 + (pl.sy - 1) * weight),
    };
  }
  return out;
}

// Base poses, degrees. Positive rot tilts the part counter-clockwise
// in screen space (toward character left when facing camera).
export const BASE_POSES: Record<string, Pose> = {
  stand: {
    armUpperL: { rot: 9 }, armUpperR: { rot: -9 },
    armLowerL: { rot: 6 }, armLowerR: { rot: -6 },
    legUpperL: { rot: 3 }, legUpperR: { rot: -3 },
  },
  sit: {
    rootY: -0.20,
    legUpperL: { rot: 78 }, legUpperR: { rot: 78 },
    legLowerL: { rot: -76 }, legLowerR: { rot: -76 },
    footL: { rot: -4 }, footR: { rot: -4 },
    armUpperL: { rot: 14 }, armUpperR: { rot: -14 },
    armLowerL: { rot: 22 }, armLowerR: { rot: -22 },
  },
  lie: {
    rootY: -0.20,
    hips: { rot: 84 }, torso: { rot: 4 }, head: { rot: -8, y: 0.01 },
    armUpperL: { rot: 26 }, armUpperR: { rot: -18 },
    armLowerL: { rot: 38 }, armLowerR: { rot: -30 },
    legUpperL: { rot: 2 }, legUpperR: { rot: -2 },
  },
  bow: {
    head: { rot: ANIM_SPEC.bowHeadDeg, y: -0.018 },
    torso: { rot: 7, y: -0.012 },
    armUpperL: { rot: 20 }, armUpperR: { rot: -20 },
    armLowerL: { rot: 34 }, armLowerR: { rot: -34 },
    brow: { y: -0.008 },
  },
};

// Idle layer: always on, never zero. Breathing, shoulder rise, head
// lag, weight shift, micro head turn, blink. Seed desynchronises cast.
export function idlePose(t: number, seed: number): Pose {
  const period = ANIM_SPEC.breathPeriodS * (0.88 + hash01(seed, 1) * 0.28);
  const phase = hash01(seed, 2) * Math.PI * 2;
  const breath = Math.sin((t / period) * Math.PI * 2 + phase);
  const breathHead = Math.sin(((t - ANIM_SPEC.headLagS) / period) * Math.PI * 2 + phase);
  const weight = Math.sin(t * 0.42 + phase * 1.7);
  // Head micro-turn: slow wander between held looks.
  const turnCycle = 3.4 + hash01(seed, 3) * 2.2;
  const turnIdx = Math.floor(t / turnCycle + hash01(seed, 4));
  const turnFrom = (hash01(seed, 100 + turnIdx) - 0.5) * 2;
  const turnTo = (hash01(seed, 101 + turnIdx) - 0.5) * 2;
  const turnU = clamp01(((t / turnCycle + hash01(seed, 4)) % 1) / 0.22);
  const turn = turnFrom + (turnTo - turnFrom) * easeInOut(turnU);
  return {
    hips: { rot: weight * 1.1, x: weight * 0.006 },
    torso: { sy: 1 + breath * ANIM_SPEC.breathScaleY, y: breath * ANIM_SPEC.shoulderRise * 0.5 },
    head: {
      rot: turn * ANIM_SPEC.headTurnDeg * 0.55 + breathHead * 0.7,
      x: turn * ANIM_SPEC.headShiftX * 0.6,
      y: breathHead * 0.005,
    },
    armUpperL: { rot: breath * 1.6 }, armUpperR: { rot: -breath * 1.6 },
    // sy carries blink amount 0..1; applyPose fades the overlay in.
    eyelid: { sy: blinkAmount(t, seed) },
  };
}
// Blink amount 0 open to 1 closed. Seeded interval 2.5 to 4.5 s,
// occasional double blink, close time inside the spec window.
export function blinkAmount(t: number, seed: number): number {
  const interval = 2.5 + hash01(seed, 5) * 2.0;
  const offset = hash01(seed, 6) * interval;
  const local = (t + offset) % interval;
  const cycle = Math.floor((t + offset) / interval);
  const close = ANIM_SPEC.blinkCloseS;
  const oneBlink = (x: number) => {
    if (x < 0 || x > close * 2) return 0;
    return x < close ? x / close : 1 - (x - close) / close;
  };
  let amount = oneBlink(local);
  if (hash01(seed, 200 + cycle) < 0.22) {
    amount = Math.max(amount, oneBlink(local - close * 2.6));
  }
  return clamp01(amount);
}

// Locomotion. phase in cycles; right foot then left foot alternate,
// knees bend on the lift phase, arms swing opposite, bob twice per
// cycle, no sideways sway. Step frequency must match ground speed:
// stepsPerSecond = speed / strideLength, stride about 0.62 height
// walk, 0.95 height run; caller passes phase from travelled distance.
export function walkPose(phase: number, amp = 1): Pose {
  const a = phase * Math.PI * 2;
  const swingL = Math.sin(a), swingR = Math.sin(a + Math.PI);
  const liftL = Math.max(0, Math.sin(a + 0.6)), liftR = Math.max(0, Math.sin(a + Math.PI + 0.6));
  return {
    rootY: Math.abs(Math.sin(a)) * ANIM_SPEC.walkBob * amp,
    hips: { rot: Math.sin(a) * 2.2 * amp },
    torso: { rot: -Math.sin(a) * 2.6 * amp },
    head: { rot: Math.sin(a) * 1.4 * amp, y: Math.abs(Math.sin(a + 0.5)) * 0.006 * amp },
    legUpperL: { rot: swingL * ANIM_SPEC.walkHipDeg * amp },
    legUpperR: { rot: swingR * ANIM_SPEC.walkHipDeg * amp },
    legLowerL: { rot: -liftL * ANIM_SPEC.walkKneeDeg * amp },
    legLowerR: { rot: -liftR * ANIM_SPEC.walkKneeDeg * amp },
    footL: { rot: -swingL * 9 * amp + liftL * 8 * amp },
    footR: { rot: -swingR * 9 * amp + liftR * 8 * amp },
    armUpperL: { rot: swingR * ANIM_SPEC.walkArmDeg * amp },
    armUpperR: { rot: -swingL * ANIM_SPEC.walkArmDeg * amp },
    armLowerL: { rot: 10 * amp + liftR * 9 * amp },
    armLowerR: { rot: -10 * amp - liftL * 9 * amp },
  };
}
export function runPose(phase: number, amp = 1): Pose {
  const a = phase * Math.PI * 2;
  const swingL = Math.sin(a), swingR = Math.sin(a + Math.PI);
  const liftL = Math.max(0, Math.sin(a + 0.7)), liftR = Math.max(0, Math.sin(a + Math.PI + 0.7));
  return {
    rootY: Math.abs(Math.sin(a)) * 0.034 * amp,
    hips: { rot: Math.sin(a) * 3.4 * amp },
    torso: { rot: ANIM_SPEC.runLeanDeg * amp - Math.sin(a) * 3.2 * amp },
    head: { rot: -4 * amp + Math.sin(a) * 1.8 * amp },
    legUpperL: { rot: swingL * ANIM_SPEC.runHipDeg * amp },
    legUpperR: { rot: swingR * ANIM_SPEC.runHipDeg * amp },
    legLowerL: { rot: -(12 + liftL * 42) * amp },
    legLowerR: { rot: -(12 + liftR * 42) * amp },
    footL: { rot: -swingL * 14 * amp },
    footR: { rot: -swingR * 14 * amp },
    armUpperL: { rot: swingR * 30 * amp },
    armUpperR: { rot: -swingL * 30 * amp },
    armLowerL: { rot: 52 * amp + liftR * 16 * amp },
    armLowerR: { rot: -52 * amp - liftL * 16 * amp },
  };
}

export type GestureKind =
  | "orate" | "point" | "raiseWeapon" | "oath" | "cough" | "bow"
  | "greet" | "holdProp" | "surprise" | "mourn" | "slash" | "fan" | "scratch" | "paddle" | "write" | "coverEars";
// Gesture layer, u = 0..1 across the scheduled gesture. Signs are the
// Antasari rev1 fix: arm rotations point OUTWARD (screen-right arm
// positive, screen-left arm negative) and arms render in front of the
// torso (arm z above torso in the part geometry), so oration, point
// and raiseWeapon never cross under the torso. Do not flip these.
// Envelope
// eases in and out except cough and slash, which pulse inside.
export function gesturePose(kind: GestureKind, u: number, t: number, seed: number): Pose {
  const env = Math.sin(clamp01(u) * Math.PI);
  const hold = easeInOut(clamp01(u / 0.18)) * easeInOut(clamp01((1 - u) / 0.18));
  switch (kind) {
    case "orate": {
      // One gesture per VO phrase: dominant hand chest to shoulder,
      // swing inside spec 15 to 30 degrees, head sweeps the ranks.
      const swing = Math.sin(t * 3.1 + seed) * ANIM_SPEC.orateSwingDeg;
      return {
        armUpperR: { rot: (52 + swing * 0.55) * hold },
        armLowerR: { rot: (18 + swing) * hold },
        armUpperL: { rot: -24 * hold }, armLowerL: { rot: -30 * hold },
        head: { rot: Math.sin(t * 0.9 + seed) * 5 * hold, x: Math.sin(t * 0.9 + seed) * ANIM_SPEC.headShiftX * hold },
        torso: { rot: Math.sin(t * 1.55 + seed) * 2.4 * hold },
        brow: { y: -0.006 * hold },
      };
    }
    case "point":
      return {
        armUpperR: { rot: 84 * hold }, armLowerR: { rot: 6 * hold },
        armUpperL: { rot: -14 * hold },
        head: { rot: -ANIM_SPEC.headTurnDeg * hold, x: ANIM_SPEC.headShiftX * hold },
        torso: { rot: -3 * hold },
      };
    case "raiseWeapon":
      return {
        armUpperR: { rot: 150 * hold }, armLowerR: { rot: 14 * hold },
        armUpperL: { rot: -24 * hold }, armLowerL: { rot: -28 * hold },
        head: { rot: -3 * hold, y: 0.008 * hold },
        torso: { rot: -3.5 * hold }, rootY: 0.012 * hold,
      };
    case "oath":
      return {
        armUpperR: { rot: 132 * hold }, armLowerR: { rot: 20 * hold },
        armUpperL: { rot: -16 * hold }, armLowerL: { rot: -34 * hold },
        head: { rot: 2 * hold, y: 0.010 * hold },
        torso: { sy: 1 + 0.012 * hold },
      };
    case "cough": {
      // Two to three forward jerks, hand to mouth, shoulders hunch.
      const pulses = Math.max(0, Math.sin(u * Math.PI * 5)) * env;
      return {
        head: { rot: 9 * env, x: ANIM_SPEC.coughJerkX * pulses * 2.2, y: -0.014 * env },
        torso: { rot: 8 * env, x: ANIM_SPEC.coughJerkX * pulses * 1.6, sy: 1 - 0.014 * env },
        armUpperR: { rot: 30 * env }, armLowerR: { rot: 108 * env },
        armUpperL: { rot: -20 * env }, armLowerL: { rot: -34 * env },
        brow: { y: -0.010 * env },
      };
    }
    case "bow":
    case "mourn": {
      const p = BASE_POSES.bow;
      const out: Pose = {};
      for (const j of Object.keys(p) as JointName[]) {
        const v = jp(p, j);
        out[j] = { rot: v.rot * hold, x: v.x * hold, y: v.y * hold, sy: 1 + (v.sy - 1) * hold };
      }
      if (kind === "mourn") {
        out.armUpperR = { rot: -6 * hold };
        out.armLowerR = { rot: -12 * hold };
      }
      return out;
    }
    case "greet":
      return {
        armUpperR: { rot: 62 * hold }, armLowerR: { rot: 16 * hold + Math.sin(t * 7) * 9 * hold },
        head: { rot: -4 * hold }, torso: { rot: -3 * hold },
      };
    case "holdProp":
      return {
        armUpperR: { rot: 34 * hold }, armLowerR: { rot: 48 * hold },
        armUpperL: { rot: -30 * hold }, armLowerL: { rot: -44 * hold },
        head: { rot: 3 * hold },
      };
    case "surprise":
      return {
        head: { rot: -5 * env, x: -0.010 * env, y: 0.012 * env },
        brow: { y: 0.012 * env },
        armUpperL: { rot: -34 * env }, armUpperR: { rot: 34 * env },
        armLowerL: { rot: -28 * env }, armLowerR: { rot: 28 * env },
        rootY: 0.014 * env,
      };
    case "slash": {
      // Keris arc 70 to 110 degrees, fast through the middle.
      const sweep = easeInOut(clamp01(u)) * 2 - 1;
      return {
        armUpperR: { rot: (40 + sweep * 52) },
        armLowerR: { rot: 24 + sweep * 32 },
        torso: { rot: -sweep * 6, x: -sweep * 0.014 },
        head: { rot: -sweep * 4 },
        legUpperL: { rot: 14 * env }, legUpperR: { rot: -12 * env },
      };
    }
    case "scratch": {
      // Garuk kepala: tangan kanan naik ke kepala, goyang kecil bingung.
      const rub = Math.sin(t * 9 + seed) * 10 * hold;
      return {
        armUpperR: { rot: 148 * hold }, armLowerR: { rot: (52 + rub) * hold },
        armUpperL: { rot: -18 * hold }, armLowerL: { rot: -26 * hold },
        head: { rot: (6 + Math.sin(t * 1.7 + seed) * 3) * hold, x: -0.008 * hold },
        torso: { rot: 2.5 * hold }, brow: { y: 0.010 * hold },
      };
    }
    case "paddle": {
      // Dayung: dua tangan mengayuh bergantian, badan ikut condong.
      const cyc = Math.sin(t * 3.4 + seed);
      return {
        armUpperR: { rot: (46 + cyc * 30) * hold }, armLowerR: { rot: (30 - cyc * 18) * hold },
        armUpperL: { rot: (-38 - cyc * 24) * hold }, armLowerL: { rot: (-44 + cyc * 20) * hold },
        torso: { rot: cyc * 5 * hold, x: cyc * 0.012 * hold },
        head: { rot: -cyc * 3 * hold },
      };
    }
    case "write": {
      // Menulis di kitab: tangan kanan coret kecil, kepala menunduk.
      const scrib = Math.sin(t * 11 + seed) * 7 * hold;
      return {
        armUpperR: { rot: 38 * hold }, armLowerR: { rot: (58 + scrib) * hold },
        armUpperL: { rot: -34 * hold }, armLowerL: { rot: -52 * hold },
        head: { rot: 10 * hold, y: -0.010 * hold },
        torso: { rot: 5 * hold },
      };
    }
    case "coverEars": {
      // Dua tangan menutup telinga, badan sedikit merunduk, gemetar
      // kecil. Gesture lama, tidak dipakai frame 1 Hewan Mematikan.
      const tremble = Math.sin(t * 24 + seed) * 2.2 * hold;
      return {
        armUpperL: { rot: (-80 + tremble) * hold, x: -0.012 * hold },
        armUpperR: { rot: (80 - tremble) * hold, x: 0.012 * hold },
        armLowerL: { rot: (-116 + tremble) * hold, x: 0.02 * hold },
        armLowerR: { rot: (116 - tremble) * hold, x: -0.02 * hold },
        head: { rot: Math.sin(t * 2.2 + seed) * 3 * hold, y: -0.012 * hold },
        torso: { rot: 4 * hold, sy: 1 - 0.012 * hold },
        brow: { y: 0.012 * hold }, rootY: -0.01 * hold,
      };
    }
    case "fan":
      return {
        armUpperR: { rot: 50 * hold },
        armLowerR: { rot: 42 * hold + Math.sin(t * 6.4 + seed) * 24 * hold },
        head: { rot: 4 * hold },
      };
    default:
      return {};
  }
}

// ------------------------------------------------------------------ rig build
export type PartTextures = Partial<Record<PartName, THREE.Texture>>;
export type Rig = {
  charId: CharId;
  root: THREE.Group; // ground origin, billboard yaw lives here
  hips: THREE.Group;
  joints: Record<JointName, THREE.Group>;
  handL: THREE.Group; // attach hand props here
  handR: THREE.Group;
  height: number;
  seed: number;
  hipsY: number;
  baseAt: Partial<Record<JointName, [number, number]>>;
  eyelidMesh: THREE.Mesh | null;
  missingParts: PartName[];
};
const JOINTS: JointName[] = [
  "hips", "torso", "head", "brow", "eyelid",
  "armUpperL", "armLowerL", "handL", "armUpperR", "armLowerR", "handR",
  "legUpperL", "legLowerL", "footL", "legUpperR", "legLowerR", "footR",
];
let texPromise: Promise<Map<string, THREE.Texture>> | null = null;
// Load part PNGs from public/main-assets/<CHAR>_<part>.png (flatten-
// copied from assets/parts_2d/<CHAR>/<part>.png). Caller wraps with
// delayRender/continueRender like Phase6 loadTextures.
export function loadPartTextures(charIds: CharId[]): Promise<Map<string, THREE.Texture>> {
  if (!texPromise) {
    const loader = new THREE.TextureLoader();
    const jobs: Array<Promise<[string, THREE.Texture]>> = [];
    for (const charId of charIds) {
      for (const [part, meta] of Object.entries(SPRITE_PARTS[charId])) {
        jobs.push(
          loader.loadAsync(staticFile(`main-assets/${meta.file}`)).then((tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 8;
            return [`${charId}:${part}`, tex] as [string, THREE.Texture];
          }),
        );
      }
    }
    texPromise = Promise.all(jobs).then((entries) => new Map(entries));
  }
  return texPromise;
}
export function texturesFor(map: Map<string, THREE.Texture>, charId: CharId): PartTextures {
  const out: PartTextures = {};
  for (const part of Object.keys(SPRITE_PARTS[charId]) as PartName[]) {
    const tex = map.get(`${charId}:${part}`);
    if (tex) out[part] = tex;
  }
  return out;
}
function partPlane(meta: SpritePartMeta, tex: THREE.Texture, size: [number, number]): THREE.Mesh {
  const [w, h] = size;
  const geo = new THREE.PlaneGeometry(w, h);
  // Translate so the manifest pivot sits at the joint origin.
  geo.translate((0.5 - meta.pivot[0]) * w, (meta.pivot[1] - 0.5) * h, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, transparent: false, alphaTest: 0.1, side: THREE.DoubleSide,
    roughness: 0.92, metalness: 0,
    emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16,
  });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = false;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.1,
  });
  return m;
}
// Build the joint hierarchy. Missing textures leave empty joints and
// are reported in rig.missingParts instead of crashing staging.
export function buildRig(
  charId: CharId, textures: PartTextures, height: number, seed: number,
): Rig {
  const root = new THREE.Group();
  root.scale.setScalar(height);
  const joints = {} as Record<JointName, THREE.Group>;
  for (const j of JOINTS) joints[j] = new THREE.Group();
  const hipsY = HIPS_Y;
  const hips = joints.hips;
  hips.position.y = hipsY;
  root.add(hips);
  // Hierarchy per spec: legs and torso hang from hips, arms and head
  // from torso, eyelid overlay and brow from head.
  const parentOf: Record<JointName, THREE.Group> = {
    hips: root, torso: hips, head: joints.torso,
    brow: joints.head, eyelid: joints.head,
    armUpperL: joints.torso, armLowerL: joints.armUpperL, handL: joints.armLowerL,
    armUpperR: joints.torso, armLowerR: joints.armUpperR, handR: joints.armLowerR,
    legUpperL: hips, legLowerL: joints.legUpperL, footL: joints.legLowerL,
    legUpperR: hips, legLowerR: joints.legUpperR, footR: joints.legLowerR,
  };
  const geometry = geometryFor();
  const baseAt: Partial<Record<JointName, [number, number]>> = {};
  for (const [part, geo] of Object.entries(geometry) as Array<[PartName, PartGeometry]>) {
    baseAt[part] = geo.at;
  }
  for (const [joint, at] of Object.entries(JOINT_AT)) baseAt[joint as JointName] = at;
  for (const j of JOINTS) {
    if (j === "hips") continue;
    const base = baseAt[j] ?? [0, 0];
    joints[j].position.set(base[0], base[1], 0);
    parentOf[j].add(joints[j]);
  }
  const missing: PartName[] = [];
  let eyelidMesh: THREE.Mesh | null = null;
  for (const [part, geo] of Object.entries(geometry) as Array<[PartName, PartGeometry]>) {
    const meta = SPRITE_PARTS[charId][part];
    const tex = textures[part];
    if (!tex) { missing.push(part); continue; }
    const plane = partPlane(meta, tex, geo.size);
    plane.position.z = geo.z;
    joints[part].add(plane);
    if (part === "eyelid") {
      // Blink overlay: hidden until applyPose fades it in.
      const mat = plane.material as THREE.MeshStandardMaterial;
      mat.transparent = true;
      mat.opacity = 0;
      plane.visible = false;
      plane.castShadow = false;
      eyelidMesh = plane;
    }
  }
  // Contact shadow disc, grounds the character on land or dock.
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.30, 28),
    new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.30, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.006;
  shadow.scale.set(1, 0.55, 1);
  root.add(shadow);
  return {
    charId, root, hips, joints,
    handL: joints.handL, handR: joints.handR,
    height, seed, hipsY, baseAt, eyelidMesh, missingParts: missing,
  };
}
export function attachHandProp(rig: Rig, side: "L" | "R", prop: THREE.Object3D) {
  (side === "L" ? rig.handL : rig.handR).add(prop);
}
// Billboard yaw at the root only; parts rotate in picture plane.
export function billboardRig(rig: Rig, camPos: THREE.Vector3) {
  rig.root.rotation.y = Math.atan2(
    camPos.x - rig.root.position.x, camPos.z - rig.root.position.z,
  );
}
export function applyPose(rig: Rig, pose: Pose) {
  rig.hips.position.y = rig.hipsY + (pose.rootY ?? 0);
  for (const j of JOINTS) {
    if (j === "hips") {
      const p = jp(pose, j);
      rig.hips.rotation.z = p.rot * D2R;
      rig.hips.position.x = p.x;
      continue;
    }
    const p = jp(pose, j);
    const joint = rig.joints[j];
    const base = rig.baseAt[j] ?? [0, 0];
    joint.rotation.z = p.rot * D2R;
    joint.position.x = base[0] + p.x;
    joint.position.y = base[1] + p.y;
    if (j !== "eyelid") joint.scale.y = p.sy;
  }
  // Eyelid sy carries blink amount: fade the closed-eye overlay in.
  if (rig.eyelidMesh) {
    const amount = clamp01(pose.eyelid?.sy ?? 0);
    rig.eyelidMesh.visible = amount > 0.02;
    (rig.eyelidMesh.material as THREE.MeshStandardMaterial).opacity = amount;
  }
}

// ------------------------------------------------------------------ animate
export type Locomotion = "stand" | "walk" | "run" | "sit" | "lie";
export type AnimateOpts = {
  frame: number;
  fps?: number; // default 30
  mode?: Locomotion;
  // Locomotion phase in cycles, from travelled distance so feet do
  // not slip: phase = distance / strideLength. If omitted, derived
  // from time at a default cadence.
  phase?: number;
  amp?: number; // background cast uses 0.7, hero 1
  gesture?: GestureKind;
  gestureU?: number; // 0..1 across the scheduled gesture
  gestureWeight?: number;
  facing?: 1 | -1; // mirror without flipping the billboard
  lookAt?: number; // extra head turn, -1 left to 1 right
};
// One call per frame per character: idle + locomotion + gesture
// layers summed per joint, deterministic from frame and rig seed.
export function animateRig(rig: Rig, opts: AnimateOpts): Pose {
  const fps = opts.fps ?? 30;
  const t = opts.frame / fps;
  const amp = opts.amp ?? 1;
  const mode = opts.mode ?? "stand";
  let pose: Pose = { ...BASE_POSES.stand };
  if (mode === "sit") pose = blendPose(pose, BASE_POSES.sit, 1);
  if (mode === "lie") pose = blendPose(pose, BASE_POSES.lie, 1);
  if (mode === "walk" || mode === "run") {
    const cadence = mode === "walk" ? 1.9 : 2.7; // cycles per second
    const phase = opts.phase ?? t * cadence + hash01(rig.seed, 7);
    pose = addPose(pose, mode === "walk" ? walkPose(phase, amp) : runPose(phase, amp));
  }
  pose = addPose(pose, idlePose(t, rig.seed), mode === "lie" ? 0.55 : 1);
  if (opts.gesture) {
    pose = addPose(
      pose,
      gesturePose(opts.gesture, opts.gestureU ?? 0.5, t, rig.seed),
      opts.gestureWeight ?? 1,
    );
  }
  if (opts.lookAt) {
    pose = addPose(pose, {
      head: {
        rot: -opts.lookAt * ANIM_SPEC.headTurnDeg,
        x: opts.lookAt * ANIM_SPEC.headShiftX,
      },
    });
  }
  rig.hips.scale.x = opts.facing ?? 1;
  applyPose(rig, pose);
  return pose;
}
// Gesture schedule helper: given shot-local frame and a list of
// {startFrame, durFrames, kind} from Whisper keyword timing, return
// the active gesture and its u, or null. Transitions ease via the
// gesture envelope, 6 to 10 frames at 30 fps.
export type GestureCue = { startFrame: number; durFrames: number; kind: GestureKind };
export function activeGesture(
  cues: GestureCue[], frame: number,
): { kind: GestureKind; u: number } | null {
  for (const cue of cues) {
    if (frame >= cue.startFrame && frame <= cue.startFrame + cue.durFrames) {
      return { kind: cue.kind, u: (frame - cue.startFrame) / Math.max(1, cue.durFrames) };
    }
  }
  return null;
}
