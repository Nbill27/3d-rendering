// Papua Selatan light presets per phase (CAMERA_LIGHTING_BIBLE.md values).
// The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
export type Phase = "morning" | "fire" | "smoke" | "charred" | "hope";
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
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    // Differentiation pass: deeper blue sky + valley haze (was pale savanna blue #3e7fd2 / #b8d0ec).
    // Fire/smoke/charred/hope phases are UNTOUCHED — the burn must stay the same orange.
    top: "#2f6fc0", hor: "#c2d2e6", skyCurve: [0.0, 0.5, 0.6], fog: "#c2d2e6", fogNear: 30, fogFar: 380, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#d4e4f8", ground: "#a88a68", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  fire: {
    az: 75, el: 40,
    lit: [1.6, 0.85, 0.35], shade: [0.28, 0.18, 0.16], lift: [0.08, 0.04, 0.02], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.8, 0.6], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.95, 0.75, 0.6],
    blob: [0.6, 0.45, 0.4], actorShadow: true,
    top: "#c86a2e", hor: "#5a3a2e", skyCurve: [0.0, 0.5, 0.6], fog: "#8a5a40", fogNear: 20, fogFar: 360, sunDisc: "#ff9a4a",
    sunCol: "#ff9a4a", sunI: 2.2, sky: "#e8b08a", ground: "#7a5a44", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02,
  },
  smoke: {
    az: 75, el: 42,
    lit: [1.2, 1.05, 0.8], shade: [0.32, 0.3, 0.28], lift: [0.1, 0.09, 0.07], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.8], charShade: 0.85, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.9, 0.85],
    blob: [0.6, 0.56, 0.5], actorShadow: false,
    top: "#b8a88f", hor: "#8a7a66", skyCurve: [0.0, 0.5, 0.6], fog: "#a89a80", fogNear: 15, fogFar: 280, sunDisc: "#000000",
    sunCol: "#e8d8b0", sunI: 1.6, sky: "#d8ccb8", ground: "#8a7a66", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
  charred: {
    az: 75, el: 45,
    // Batch 6: modest lift — the charred ground read as a near-black void from the low
    // S33/S34/S35/S36 cameras (bottom 45-55% pure black, over the 25% rule). The S29 note
    // already called for a lighting pass on this phase, not another camera tweak. Affects
    // S28/S29/37/38 too (regression-checked in their stills).
    lit: [1.25, 1.2, 1.15], shade: [0.3, 0.3, 0.32], lift: [0.08, 0.08, 0.09], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.95, 0.93, 0.95], charShade: 0.88, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.92, 0.96],
    blob: [0.5, 0.5, 0.52], actorShadow: false,
    top: "#7d7871", hor: "#4a4640", skyCurve: [0.0, 0.5, 0.6], fog: "#57524c", fogNear: 20, fogFar: 320, sunDisc: "#000000",
    sunCol: "#d8d0c8", sunI: 1.8, sky: "#b8b2aa", ground: "#6a655e", hemiI: 0.55,
    bias: -0.0003, normalBias: 0.02,
  },
  hope: {
    az: 60, el: 35,
    lit: [1.7, 1.4, 1.0], shade: [0.3, 0.28, 0.26], lift: [0.06, 0.05, 0.04], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.78], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.88, 0.8],
    blob: [0.62, 0.56, 0.5], actorShadow: true,
    top: "#8a7a6a", hor: "#d8c8a8", skyCurve: [0.0, 0.5, 0.6], fog: "#c8b898", fogNear: 25, fogFar: 420, sunDisc: "#ffd9a0",
    sunCol: "#ffd9a0", sunI: 3.2, sky: "#e8dcc0", ground: "#8a7a60", hemiI: 0.5,
    bias: -0.0003, normalBias: 0.02,
  },
};

/** world-only look per phase (sky stops by elevation in degrees, wetland colours, cloud palette).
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
    // Differentiation pass: deeper blue sky over the hills (was pale savanna blue).
    sky: { c: ["#a8c4e8", "#8ab0e0", "#5a90d0", "#3a78c0", "#2a5fb0"], e: [0, 3, 8, 16, 40] },
    water: { near: "#5fa8c8", mid: "#3a86b8", far: "#2a5f9a", crest: "#bfe8f5", trough: "#1e4a78", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  fire: {
    sky: { c: ["#5a3a2e", "#8a4a2e", "#c86a2e", "#e8863a", "#f2a45a"], e: [0, 3, 8, 16, 40] },
    water: { near: "#7a4a30", mid: "#5a3826", far: "#3a2620", crest: "#c88a5a", trough: "#2a1a14", glint: "#ffb060", shade: [0.5, 0.4, 0.35] },
    cloud: { lit: "#e8a06a", mid: "#c87848", shade: "#8a5a48" },
    bounce: [0.05, 0.02, 0.0],
    sat: 0.85,
  },
  smoke: {
    sky: { c: ["#8a7a66", "#a89a80", "#b8a88f", "#c8b898", "#d8c8a8"], e: [0, 3, 8, 16, 40] },
    water: { near: "#8a7a66", mid: "#6a5f52", far: "#4a4238", crest: "#c8b898", trough: "#3a342c", glint: "#e8dcc0", shade: [0.5, 0.48, 0.44] },
    cloud: { lit: "#d8ccb8", mid: "#b8a890", shade: "#8a7a66" },
    bounce: [0.02, 0.02, 0.01],
    sat: 0.95,
  },
  charred: {
    sky: { c: ["#3a3632", "#4a4642", "#5a5550", "#6a6560", "#7a756e"], e: [0, 3, 8, 16, 40] },
    water: { near: "#4a4642", mid: "#3a3632", far: "#2a2624", crest: "#8a8480", trough: "#1e1b18", glint: "#a8a29a", shade: [0.42, 0.42, 0.44] },
    cloud: { lit: "#8a8480", mid: "#6a6560", shade: "#4a4642" },
    bounce: [0, 0, 0],
    sat: 0.9,
  },
  hope: {
    sky: { c: ["#d8c8a8", "#c8b898", "#b8a888", "#a89878", "#8a7a6a"], e: [0, 3, 8, 16, 40] },
    water: { near: "#7aa888", mid: "#5a8a6a", far: "#3a6a4a", crest: "#c8e8d0", trough: "#2a4a38", glint: "#ffe8b0", shade: [0.5, 0.55, 0.5] },
    cloud: { lit: "#fdf6e8", mid: "#e8dcc0", shade: "#c8b898" },
    bounce: [0.04, 0.03, 0.01],
    sat: 1.05,
  },
};
