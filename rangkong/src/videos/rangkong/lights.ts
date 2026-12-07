// Rangkong Gading light presets: warm morning ("morning", most shots: the
// sun breaks through the canopy), tense dim ("tense", shot 4: the light
// dims as the threat arrives), dark cloth ("carve", shot 5: the carving on
// dark cloth, one warm spot), damaged haze ("ruin", shot 8: brown-grey haze
// over the cleared land), dim forest ("dark", shot 9: the background dims
// so the bird and the KRITIS text hold the frame).
// The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = straight ahead =
// backlight, +90 = screen right, 180 = behind camera), el = elevation.
// lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
import { Phase } from "./story";

export type C3 = [number, number, number];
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
    az: 55, el: 38,
    lit: [1.55, 1.28, 0.95], shade: [0.34, 0.38, 0.34], lift: [0.16, 0.15, 0.12], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.95, 0.85], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.95, 0.92, 0.85],
    blob: [0.42, 0.4, 0.3], actorShadow: true,
    top: "#7fb2d9", hor: "#ffe6b8", skyCurve: [0.0, 0.5, 0.6], fog: "#77875f", fogNear: 35, fogFar: 300, sunDisc: "#fff2c8",
    sunCol: "#ffe6a8", sunI: 2.4, sky: "#a8c8e0", ground: "#5a6a44", hemiI: 1.0,
    bias: -0.0003, normalBias: 0.02,
  },
  tense: {
    az: 60, el: 30,
    lit: [1.05, 0.95, 0.85], shade: [0.26, 0.28, 0.3], lift: [0.1, 0.1, 0.11], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [0.95, 0.92, 0.88], charShade: 0.8, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.9, 0.88, 0.85],
    blob: [0.36, 0.34, 0.3], actorShadow: true,
    top: "#5a7a9a", hor: "#c8b898", skyCurve: [0.0, 0.5, 0.6], fog: "#a8a888", fogNear: 24, fogFar: 200, sunDisc: "#e8d8a8",
    sunCol: "#e8d8a0", sunI: 1.5, sky: "#8a9a9a", ground: "#4a4a38", hemiI: 0.75,
    bias: -0.0003, normalBias: 0.02,
  },
  carve: {
    az: 45, el: 45,
    lit: [1.7, 1.25, 0.8], shade: [0.22, 0.2, 0.22], lift: [0.08, 0.08, 0.09], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.8], charShade: 0.85, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.9, 0.84],
    blob: [0.3, 0.28, 0.28], actorShadow: true,
    top: "#2a2438", hor: "#4a3444", skyCurve: [0.0, 0.5, 0.6], fog: "#453848", fogNear: 20, fogFar: 160, sunDisc: "#ffe0a0",
    sunCol: "#ffd890", sunI: 2.6, sky: "#5a4860", ground: "#453830", hemiI: 1.0,
    bias: -0.0003, normalBias: 0.02,
  },
  ruin: {
    az: 65, el: 32,
    lit: [1.3, 1.1, 0.85], shade: [0.32, 0.3, 0.28], lift: [0.13, 0.12, 0.11], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [0.98, 0.94, 0.86], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.93, 0.9, 0.85],
    blob: [0.4, 0.36, 0.3], actorShadow: true,
    top: "#8a94a0", hor: "#d8c8a0", skyCurve: [0.0, 0.5, 0.6], fog: "#b8a888", fogNear: 22, fogFar: 180, sunDisc: "#f0e0b0",
    sunCol: "#f0dcb0", sunI: 1.8, sky: "#a8a898", ground: "#6a5638", hemiI: 0.85,
    bias: -0.0003, normalBias: 0.02,
  },
  dark: {
    az: 50, el: 35,
    lit: [1.2, 1.05, 0.9], shade: [0.26, 0.27, 0.3], lift: [0.1, 0.1, 0.11], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [0.98, 0.94, 0.88], charShade: 0.85, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.9, 0.86],
    blob: [0.34, 0.32, 0.3], actorShadow: true,
    top: "#4a5a74", hor: "#a89880", skyCurve: [0.0, 0.5, 0.6], fog: "#6a705c", fogNear: 30, fogFar: 260, sunDisc: "#f0e0b0",
    sunCol: "#f0dcb0", sunI: 1.6, sky: "#7a8290", ground: "#44483a", hemiI: 0.7,
    bias: -0.0003, normalBias: 0.02,
  },
};

/** world-only look per phase (sky stops by elevation in degrees, cloud palette).
 *  All colours are ON-SCREEN targets under the current Neutral tone map; world.ts pre-inverts
 *  the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };
  cloud: { lit: string; mid: string; shade: string };
  bounce: C3;
  sat: number;
};
export const LOOK: Record<Phase, WorldLook> = {
  morning: {
    // WORLDFIX: horizon stops deepened (was #f2d49a / #a8c8d8, a pale cream
    // band behind the bird in S01/S03/S04/S06/S07/S10/S11): warm gold at
    // 3 deg, green-teal at 8 deg, so the black bird separates from the sky.
    sky: { c: ["#ffe9bb", "#e2c184", "#8fb0a0", "#6a9ab8", "#4a7a9a"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fff8ea", mid: "#f0dcc0", shade: "#c8b8a0" },
    bounce: [0.05, 0.045, 0.03],
    sat: 1.15,
  },
  tense: {
    sky: { c: ["#d8c8a0", "#b59f78", "#6f8078", "#5a7a9a", "#3a5068"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#e8dcc8", mid: "#c8b8a0", shade: "#989078" },
    bounce: [0.04, 0.035, 0.03],
    sat: 1.05,
  },
  carve: {
    sky: { c: ["#7a5a68", "#5a4458", "#40344a", "#322a42", "#241e30"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#6a5a6a", mid: "#4a3c50", shade: "#2c2438" },
    bounce: [0.03, 0.025, 0.03],
    sat: 1.1,
  },
  ruin: {
    // WORLDFIX ROUND 2: horizon stops deepened (was #d8c8a0 / #a8a890) to
    // kill the last of the pale band in S08.
    sky: { c: ["#e8d8b0", "#c9b183", "#8f9a80", "#8a94a0", "#6a7a8a"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#f0e0c0", mid: "#c8b898", shade: "#a89878" },
    bounce: [0.05, 0.04, 0.03],
    sat: 1.05,
  },
  dark: {
    // WORLDFIX: S09 was washed pale grey (fog too strong, pale sky stops).
    // Sky deepened at every stop and fog pushed out (near 30, far 260) so
    // the forest depth returns behind the bird.
    sky: { c: ["#b8a888", "#8a7a64", "#5f6d7d", "#3f4f66", "#2c3850"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#d8ccb8", mid: "#a89a88", shade: "#787a6a" },
    bounce: [0.04, 0.035, 0.03],
    sat: 1.05,
  },
};
