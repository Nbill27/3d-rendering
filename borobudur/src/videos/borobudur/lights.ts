// Borobudur light presets: bright morning day ("day", the reveal + discovery +
// restoration + payoff), pale foggy mist ("mist", the lost temple + the loop-back),
// warm dramatic dusk ("dusk", the abandonment), HOT DUSTY HAZE ("dust", the
// construction S4-S7: low warm sun, dusty air, hazy distance, warm bounce.
// FIX ROUND 1, wowo 2026-12-05: the construction beats must feel hot and dusty,
// not the same clean morning light as the S3 reveal.) The sun/moon is
// CAMERA-RELATIVE and frozen per shot (world.ts update()): az = degrees from the shot
// camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers
// for shade.ts (may exceed 1).
export type Phase = "day" | "mist" | "dusk" | "dust" | "ash";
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
  day: {
    az: 60, el: 55,
    lit: [1.9, 1.7, 1.4], shade: [0.4, 0.38, 0.35], lift: [0.12, 0.1, 0.09], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.98, 0.9], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.95, 0.93, 0.88],
    blob: [0.55, 0.5, 0.45], actorShadow: true,
    top: "#5a8ac8", hor: "#a8c8e8", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0e8", fogNear: 40, fogFar: 500, sunDisc: "#fff0c0",
    sunCol: "#ffe8b0", sunI: 2.6, sky: "#8ab8e8", ground: "#6a7a5a", hemiI: 0.55,
    bias: -0.0003, normalBias: 0.02,
  },
  mist: {
    az: 60, el: 40,
    lit: [1.4, 1.4, 1.35], shade: [0.45, 0.46, 0.44], lift: [0.16, 0.15, 0.14], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.98, 0.98, 0.96], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.92, 0.93, 0.9],
    blob: [0.5, 0.52, 0.5], actorShadow: true,
    top: "#9aa8a0", hor: "#c8d0c0", skyCurve: [0.0, 0.5, 0.6], fog: "#b8c4b8", fogNear: 12, fogFar: 120, sunDisc: "#e8ece0",
    sunCol: "#d8e0d0", sunI: 1.8, sky: "#a8b8a8", ground: "#5a6a58", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
  dusk: {
    az: 60, el: 22,
    lit: [1.75, 1.35, 0.9], shade: [0.34, 0.28, 0.32], lift: [0.11, 0.07, 0.08], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.9, 0.78], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.88, 0.82],
    blob: [0.6, 0.52, 0.48], actorShadow: true,
    top: "#8a4a6a", hor: "#e8a878", skyCurve: [0.0, 0.5, 0.6], fog: "#d89a78", fogNear: 25, fogFar: 380, sunDisc: "#ffb060",
    sunCol: "#ff9040", sunI: 2.2, sky: "#e8b890", ground: "#5a4a3a", hemiI: 0.45,
    bias: -0.0003, normalBias: 0.02,
  },
  dust: {
    az: 45, el: 48,
    lit: [2.0, 1.7, 1.25], shade: [0.45, 0.4, 0.34], lift: [0.14, 0.11, 0.08], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.95, 0.82], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.95, 0.9, 0.8],
    blob: [0.58, 0.52, 0.44], actorShadow: true,
    top: "#7aa0c8", hor: "#d8c8a8", skyCurve: [0.0, 0.5, 0.6], fog: "#c8b898", fogNear: 25, fogFar: 300, sunDisc: "#ffe0a0",
    sunCol: "#ffd890", sunI: 2.4, sky: "#c8b898", ground: "#7a6a4a", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
  // FIX ROUND 2: "ash" for shot 12 only. Volcanic-ash sky: grey-warm sky
  // (not S3 blue), short fog so the horizon hazes out, dim grey sun, cold
  // grey character tint. The S12 mood must read clearly different from S3.
  ash: {
    az: 60, el: 50,
    lit: [1.5, 1.45, 1.35], shade: [0.42, 0.42, 0.42], lift: [0.14, 0.14, 0.13], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.95, 0.95, 0.94], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.9, 0.9, 0.9],
    blob: [0.5, 0.5, 0.5], actorShadow: true,
    top: "#8a8278", hor: "#b8b0a0", skyCurve: [0.0, 0.5, 0.6], fog: "#a8a098", fogNear: 25, fogFar: 220, sunDisc: "#d8d0c0",
    sunCol: "#c8c0b0", sunI: 2.0, sky: "#a8a098", ground: "#5a5248", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
};

/** world-only look per phase (sky stops by elevation in degrees, water colours, cloud palette).
 *  All colours are ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts
 *  the tone map (shade.ts untone). Borobudur has no sea: the "water" slot carries the
 *  jungle-floor greens (kept for the type; unused by the world). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Phase, WorldLook> = {
  day: {
    sky: { c: ["#7ab8e8", "#5a9ad8", "#4a7ab8", "#3a5a98", "#2a3a78"], e: [0, 3, 8, 16, 40] },
    water: { near: "#6a8a5a", mid: "#4a6a3a", far: "#3a5a2a", crest: "#a8c888", trough: "#2a3a1a", glint: "#e8f0c8", shade: [0.5, 0.55, 0.45] },
    cloud: { lit: "#f0f0e8", mid: "#c8c8b8", shade: "#8a8a7a" },
    bounce: [0.05, 0.04, 0.02],
    sat: 1.05,
  },
  mist: {
    sky: { c: ["#c8d0c0", "#b0bcb0", "#98a898", "#7a8a7a", "#5a6a5a"], e: [0, 3, 8, 16, 40] },
    water: { near: "#7a8a6a", mid: "#5a6a4a", far: "#4a5a3a", crest: "#b8c8a8", trough: "#3a4a2a", glint: "#e8ece0", shade: [0.5, 0.52, 0.48] },
    cloud: { lit: "#e8ece4", mid: "#b8c4b4", shade: "#8a988a" },
    bounce: [0.04, 0.04, 0.03],
    sat: 0.95,
  },
  dusk: {
    sky: { c: ["#e8a878", "#d88868", "#b86a58", "#8a4a5a", "#5a3048"], e: [0, 3, 8, 16, 40] },
    water: { near: "#c88a5a", mid: "#a86848", far: "#7a4a38", crest: "#ffe8c8", trough: "#5a3828", glint: "#ffd9a0", shade: [0.55, 0.5, 0.45] },
    cloud: { lit: "#eec9a0", mid: "#c07a58", shade: "#7a4a58" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.05,
  },
  dust: {
    sky: { c: ["#c8b898", "#b8a888", "#a88868", "#8a6a4a", "#6a4a34"], e: [0, 3, 8, 16, 40] },
    water: { near: "#7a6a4a", mid: "#5a4a34", far: "#4a3a28", crest: "#c8b898", trough: "#3a2a1a", glint: "#ffe8b0", shade: [0.55, 0.5, 0.42] },
    cloud: { lit: "#f0e8d0", mid: "#c8b898", shade: "#8a7a5a" },
    bounce: [0.06, 0.04, 0.02],
    sat: 1.0,
  },
  ash: {
    sky: { c: ["#b8b0a0", "#a8a098", "#989088", "#787068", "#585048"], e: [0, 3, 8, 16, 40] },
    water: { near: "#6a6258", mid: "#524a42", far: "#423a34", crest: "#b8b0a0", trough: "#322a24", glint: "#e8e0d0", shade: [0.5, 0.5, 0.48] },
    cloud: { lit: "#d8d0c0", mid: "#a8a098", shade: "#6a625a" },
    bounce: [0.05, 0.05, 0.05],
    sat: 0.9,
  },
};
