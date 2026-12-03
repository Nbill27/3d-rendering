// Singhasari light presets: warm dramatic dusk ("dusk", palace + map) and deep blue
// night ("night", cavalry silhouettes + mysterious map). The sun/moon is CAMERA-RELATIVE
// and frozen per shot (world.ts update()): az = degrees from the shot camera's forward
// axis (0 = sun straight ahead = backlight, +90 = screen right, 180 = behind camera),
// el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Torches are the warm local light in every palace shot (world.ts, emissive + glow).
export type Phase = "dusk" | "night";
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
  dusk: {
    az: 60, el: 22,
    lit: [1.75, 1.35, 0.9], shade: [0.34, 0.28, 0.32], lift: [0.11, 0.07, 0.08], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.9, 0.78], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.88, 0.82],
    blob: [0.6, 0.52, 0.48], actorShadow: true,
    top: "#8a4a6a", hor: "#e8a878", skyCurve: [0.0, 0.5, 0.6], fog: "#d89a78", fogNear: 25, fogFar: 380, sunDisc: "#ffb060",
    sunCol: "#ff9040", sunI: 2.2, sky: "#e8b890", ground: "#5a4a3a", hemiI: 0.45,
    bias: -0.0003, normalBias: 0.02,
  },
  night: {
    az: 45, el: 35,
    lit: [1.1, 1.15, 1.35], shade: [0.22, 0.24, 0.34], lift: [0.05, 0.06, 0.1], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.95, 0.95, 1.05], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.9, 1.0],
    blob: [0.5, 0.5, 0.55], actorShadow: true,
    top: "#1a2a55", hor: "#4a5a8a", skyCurve: [0.0, 0.5, 0.6], fog: "#3a4a72", fogNear: 30, fogFar: 380, sunDisc: "#e8f0ff",
    sunCol: "#c8d8ff", sunI: 1.6, sky: "#2a3a66", ground: "#2a2a3a", hemiI: 0.4,
    bias: -0.00025, normalBias: 0.015,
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
  dusk: {
    sky: { c: ["#e8a878", "#d88868", "#b86a58", "#8a4a5a", "#5a3048"], e: [0, 3, 8, 16, 40] },
    water: { near: "#c88a5a", mid: "#a86848", far: "#7a4a38", crest: "#ffe8c8", trough: "#5a3828", glint: "#ffd9a0", shade: [0.55, 0.5, 0.45] },
    cloud: { lit: "#eec9a0", mid: "#c07a58", shade: "#7a4a58" }, // FIX batch 1: the old cream clouds (#fdf0d8) read as flat panels against the dusk sky - muted, duskier tones
    bounce: [0.04, 0.02, 0.0],
    sat: 1.05,
  },
  night: {
    sky: { c: ["#3a4a7a", "#2a3a66", "#1e2a4e", "#16203c", "#0e1628"], e: [0, 3, 8, 16, 40] },
    water: { near: "#2a3a66", mid: "#1e2a4e", far: "#16203c", crest: "#8a9ac8", trough: "#0e1628", glint: "#e8f0ff", shade: [0.4, 0.44, 0.55] },
    cloud: { lit: "#8a94b8", mid: "#5a6488", shade: "#3a4266" },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
};
