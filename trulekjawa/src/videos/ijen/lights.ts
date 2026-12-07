// Trulek Jawa light presets: coastal marsh in four phases.
// dawn (S01-07): warm morning golden light, low sun from the east.
// day (S08-11): brighter neutral daylight, higher sun.
// dusk (S12-16): warm orange low sun, longer shadows.
// grey (S17-18): flat overcast, low sun intensity, grey-blue sky.
// The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = straight ahead =
// backlight, +90 = screen right, 180 = behind camera), el = elevation.
// lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Sky stops keep the top half of wide shots readable (no dead-black sky;
// the Ijen night regrade lesson: the horizon band is lifted in every phase).
export type Phase = "dawn" | "day" | "dusk" | "grey";
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
  // Ricks fix item 1: the fill light was OFF (intensity 0) in world.ts,
  // leaving every shaded surface to fall to black. fillI is the per-phase
  // intensity, fillCol the fill colour (cool, opposite the warm sun).
  fillI: number; fillCol: string;
};
export const LIGHTS: Record<Phase, LightPreset> = {
  dawn: {
    az: 75, el: 18,
    // Warm morning gold, adapted from Ijen dawn (the lake turquoise pop
    // becomes marsh water green-gold here). Low sun, long soft shadows.
    lit: [1.65, 1.25, 0.85], shade: [0.45, 0.43, 0.5], lift: [0.22, 0.2, 0.18], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.82], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.9, 0.84],
    blob: [0.5, 0.46, 0.42], actorShadow: true,
    top: "#7a90b8", hor: "#e8b890", skyCurve: [0.0, 0.5, 0.6], fog: "#c8b8a8", fogNear: 35, fogFar: 450, sunDisc: "#ffe0b0",
    sunCol: "#ffe0a8", sunI: 3.4, sky: "#b8c0d0", ground: "#5a5044", hemiI: 1.15,
    bias: -0.0003, normalBias: 0.02,
    fillI: 0.55, fillCol: "#5a6a9a",
  },
  day: {
    az: 60, el: 55,
    // Brighter neutral daylight: high sun, short shadows, colours true.
    // The museum drawer (S08) and the search boat (S09) need clean light.
    lit: [1.9, 1.85, 1.7], shade: [0.52, 0.54, 0.58], lift: [0.26, 0.26, 0.24], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.98, 0.94], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.96, 0.95, 0.92],
    blob: [0.45, 0.45, 0.42], actorShadow: true,
    top: "#6a8ac0", hor: "#c8d8e8", skyCurve: [0.0, 0.5, 0.6], fog: "#b8c8d8", fogNear: 40, fogFar: 500, sunDisc: "#fff8e0",
    sunCol: "#fff2d0", sunI: 4.0, sky: "#a8b8d0", ground: "#6a6248", hemiI: 1.35,
    bias: -0.0003, normalBias: 0.02,
    fillI: 0.6, fillCol: "#5a6a8a",
  },
  dusk: {
    az: 100, el: 10,
    // Warm orange low sun, long shadows, the marsh edge burns gold.
    // Hunter (S15) and the PUNAH document (S16) sit in this light.
    lit: [2.0, 1.3, 0.7], shade: [0.48, 0.42, 0.48], lift: [0.26, 0.2, 0.16], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.88, 0.72], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.96, 0.86, 0.76],
    blob: [0.48, 0.4, 0.36], actorShadow: true,
    top: "#5a4a78", hor: "#f09048", skyCurve: [0.0, 0.5, 0.6], fog: "#b89078", fogNear: 35, fogFar: 450, sunDisc: "#ff9030",
    sunCol: "#ffb060", sunI: 3.3, sky: "#8a6a78", ground: "#4a3a30", hemiI: 1.15,
    bias: -0.0003, normalBias: 0.02,
    fillI: 0.6, fillCol: "#6a5a8a",
  },
  grey: {
    az: 45, el: 30,
    // Flat overcast: low sun intensity, soft shadowless light, grey-blue
    // sky. The sky stays readable (horizon lifted to #9aa4b4), never a
    // dead grey slab; the cracked earth still reads warm brown under it.
    lit: [1.1, 1.15, 1.25], shade: [0.62, 0.65, 0.72], lift: [0.3, 0.31, 0.33], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.95, 0.97, 1.0], charShade: 0.92, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.9, 0.93, 0.98],
    blob: [0.4, 0.42, 0.45], actorShadow: true,
    top: "#6a7488", hor: "#9aa4b4", skyCurve: [0.0, 0.5, 0.6], fog: "#8a94a4", fogNear: 30, fogFar: 350, sunDisc: "#d8dce4",
    sunCol: "#c8ccd8", sunI: 1.7, sky: "#7a8498", ground: "#5a5a52", hemiI: 1.45,
    bias: -0.0003, normalBias: 0.02,
    fillI: 0.75, fillCol: "#6a7a92",
  },
};

/** world-only look per phase (sky stops by elevation in degrees, water colours, cloud palette).
 *  All colours are ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts
 *  the tone map (shade.ts untone). The "water" slot carries the MARSH water colours here. */
export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Phase, WorldLook> = {
  dawn: {
    // Golden morning: warm horizon, cool blue overhead, marsh water
    // green-gold with a warm sky reflection.
    sky: { c: ["#e8b890", "#d8a880", "#a88898", "#7a90b8", "#5a6a98"], e: [0, 3, 8, 16, 40] },
    water: { near: "#5a8a6a", mid: "#4a7a62", far: "#467a64", crest: "#a8d8b8", trough: "#36584a", glint: "#ffe8c0", shade: [0.5, 0.55, 0.5] },
    cloud: { lit: "#f0d8b8", mid: "#c8a890", shade: "#8a7a88" },
    bounce: [0.08, 0.07, 0.05],
    sat: 1.15,
  },
  day: {
    // Clean daylight: pale blue sky, bright green-brown shallow water.
    sky: { c: ["#c8d8e8", "#b8c8e0", "#98a8c8", "#6a8ac0", "#4a648e"], e: [0, 3, 8, 16, 40] },
    water: { near: "#6a9a7a", mid: "#5a8a6e", far: "#568a70", crest: "#c8e8d0", trough: "#466a58", glint: "#f0fff0", shade: [0.5, 0.55, 0.5] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.06, 0.06, 0.05],
    sat: 1.12,
  },
  dusk: {
    // Orange low sun: the horizon burns, the water carries the orange.
    sky: { c: ["#f09048", "#d87858", "#8a5a78", "#5a4a78", "#3a3458"], e: [0, 3, 8, 16, 40] },
    water: { near: "#9a7a58", mid: "#8a6a50", far: "#6a5442", crest: "#f0b070", trough: "#4a382a", glint: "#ffd8a0", shade: [0.5, 0.5, 0.45] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.12, 0.08, 0.05],
    sat: 1.18,
  },
  grey: {
    // Overcast: grey-blue sky, flat cold water, no warm bounce.
    sky: { c: ["#9aa4b4", "#8a94a4", "#7a8498", "#5f6a7e", "#454e60"], e: [0, 3, 8, 16, 40] },
    water: { near: "#6a7a7e", mid: "#5e6e72", far: "#4e5e62", crest: "#9aa8ac", trough: "#3a464a", glint: "#d8e0e4", shade: [0.55, 0.58, 0.62] },
    cloud: { lit: "#d8dce4", mid: "#b8bec8", shade: "#8a90a0" },
    bounce: [0.06, 0.07, 0.08],
    sat: 1.05,
  },
};
