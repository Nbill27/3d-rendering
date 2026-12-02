// MBG light presets: bright school morning ("morning"), stronger flatter serious midday
// ("midday"), warm golden late light ("golden", closing lead-in only).
// The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// No fire, smoke, charred or hope phases: the MBG video is calm, bright and ordinary.
export type Phase = "morning" | "midday" | "golden";
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};
export const LIGHTS: Record<Phase, LightPreset> = {
  morning: {
    az: 75, el: 55,
    lit: [1.62, 1.54, 1.38], shade: [0.32, 0.31, 0.38], lift: [0.06, 0.07, 0.12], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true,
    top: "#2f6fc0", hor: "#c2d2e6", skyCurve: [0.0, 0.5, 0.6], fog: "#c2d2e6", fogNear: 30, fogFar: 380, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 3.0, sky: "#d4e4f8", ground: "#a88a68", hemiI: 0.6,
    bias: -0.00025, normalBias: 0.015,
  },
  midday: {
    az: 75, el: 62,
    lit: [1.58, 1.52, 1.42], shade: [0.34, 0.33, 0.38], lift: [0.06, 0.07, 0.12], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.95, 0.94], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.93, 0.91, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true,
    top: "#2a68b8", hor: "#bccfe4", skyCurve: [0.0, 0.5, 0.6], fog: "#bccfe4", fogNear: 30, fogFar: 380, sunDisc: "#000000",
    sunCol: "#fff6e8", sunI: 3.0, sky: "#d0e0f4", ground: "#a88a68", hemiI: 0.6,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 60, el: 25,
    lit: [1.7, 1.35, 0.95], shade: [0.32, 0.28, 0.26], lift: [0.07, 0.05, 0.04], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.9, 0.75], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.88, 0.78],
    blob: [0.62, 0.55, 0.48], actorShadow: true,
    top: "#c87a4a", hor: "#f2c898", skyCurve: [0.0, 0.5, 0.6], fog: "#e8b890", fogNear: 25, fogFar: 380, sunDisc: "#ffd9a0",
    sunCol: "#ffb060", sunI: 2.4, sky: "#f2d0a8", ground: "#8a7a60", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
};

/** world-only look per phase (sky stops by elevation in degrees, water colours, cloud palette).
 *  All colours are ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts
 *  the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Phase, WorldLook> = {
  morning: {
    sky: { c: ["#a8c4e8", "#8ab0e0", "#5a90d0", "#3a78c0", "#2a5fb0"], e: [0, 3, 8, 16, 40] },
    water: { near: "#5fa8c8", mid: "#3a86b8", far: "#2a5f9a", crest: "#bfe8f5", trough: "#1e4a78", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  midday: {
    sky: { c: ["#a2bee6", "#84aad8", "#5488c8", "#3872b8", "#2860a8"], e: [0, 3, 8, 16, 40] },
    water: { near: "#5fa8c8", mid: "#3a86b8", far: "#2a5f9a", crest: "#bfe8f5", trough: "#1e4a78", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#f8f6f0", mid: "#dde2f0", shade: "#bfc8e6" },
    bounce: [0, 0, 0],
    sat: 1.06,
  },
  golden: {
    sky: { c: ["#f2c898", "#e8a878", "#d88858", "#c87848", "#a85a38"], e: [0, 3, 8, 16, 40] },
    water: { near: "#c88a5a", mid: "#a86848", far: "#7a4a38", crest: "#ffe8c8", trough: "#5a3828", glint: "#ffd9a0", shade: [0.55, 0.5, 0.45] },
    cloud: { lit: "#fdf0d8", mid: "#f2c898", shade: "#d89a78" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.05,
  },
};
