// Kawah Ijen light presets: total night ("night", shots 1-6, 10-11: the blue
// fire is the only strong light, moon + stars dim) and thin dawn ("dawn",
// shots 7-9, 12: the lake turns turquoise as the eastern sky pales; the blue
// fire is invisible in daylight, so the flames hide in dawn shots).
// The sun/moon is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = straight ahead =
// backlight, +90 = screen right, 180 = behind camera), el = elevation.
// lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
export type Phase = "night" | "dawn";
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
  night: {
    az: 60, el: 50,
    lit: [0.27, 0.33, 0.62], shade: [0.10, 0.12, 0.22], lift: [0.04, 0.05, 0.09], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.62, 0.68, 0.95], charShade: 0.8, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.6, 0.65, 0.9],
    blob: [0.16, 0.17, 0.26], actorShadow: true,
    top: "#0a1230", hor: "#1a2448", skyCurve: [0.0, 0.5, 0.6], fog: "#141c3c", fogNear: 30, fogFar: 400, sunDisc: "#d8e0f0",
    sunCol: "#b8c8e8", sunI: 0.9, sky: "#1a2448", ground: "#1a1a26", hemiI: 0.35,
    bias: -0.0003, normalBias: 0.02,
  },
  dawn: {
    az: 75, el: 18,
    lit: [1.5, 1.2, 0.9], shade: [0.34, 0.32, 0.38], lift: [0.10, 0.08, 0.09], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.82], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.9, 0.84],
    blob: [0.5, 0.46, 0.42], actorShadow: true,
    top: "#7a90b8", hor: "#e8b890", skyCurve: [0.0, 0.5, 0.6], fog: "#c8b8a8", fogNear: 35, fogFar: 450, sunDisc: "#ffe0b0",
    sunCol: "#ffd9a0", sunI: 2.0, sky: "#b8c0d0", ground: "#4a4438", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
};

/** world-only look per phase (sky stops by elevation in degrees, water colours, cloud palette).
 *  All colours are ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts
 *  the tone map (shade.ts untone). The "water" slot carries the LAKE colours here. */
export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Phase, WorldLook> = {
  night: {
    sky: { c: ["#0a1230", "#101a3e", "#141c3c", "#0e1430", "#080c22"], e: [0, 3, 8, 16, 40] },
    water: { near: "#0e2a30", mid: "#0a2228", far: "#081a20", crest: "#2a6a6a", trough: "#061014", glint: "#4a9a9a", shade: [0.3, 0.35, 0.4] },
    cloud: { lit: "#2a3454", mid: "#1c2440", shade: "#121830" },
    bounce: [0.02, 0.02, 0.04],
    sat: 1.0,
  },
  dawn: {
    sky: { c: ["#e8b890", "#d8a880", "#a88898", "#7a90b8", "#5a6a98"], e: [0, 3, 8, 16, 40] },
    water: { near: "#2ab8a8", mid: "#1f9e92", far: "#17887c", crest: "#7ae8d8", trough: "#0f6a60", glint: "#d8f8f0", shade: [0.5, 0.55, 0.5] },
    cloud: { lit: "#f0d8b8", mid: "#c8a890", shade: "#8a7a88" },
    bounce: [0.05, 0.04, 0.02],
    sat: 1.05,
  },
};
