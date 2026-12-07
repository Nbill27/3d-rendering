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
    // FIX ROUND 1: night was so dark that S02/S05/S11 read 45-70% black
    // and the miner was a silhouette. Lit/shade/lift all raised, hemi
    // and moon nearly doubled, character tint lightened and character
    // shadow softened, so night still reads as night but nothing vanishes.
    // RICKSTYLE: stronger blue night contrast + saturation, so the fire-lit
    // night reads cinematic, not flat dark blue.
    lit: [0.56, 0.62, 1.0], shade: [0.17, 0.19, 0.36], lift: [0.10, 0.11, 0.18], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.78, 0.82, 1.0], charShade: 0.7, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.72, 0.76, 0.95],
    blob: [0.16, 0.17, 0.26], actorShadow: true,
    // VISUAL FIX 8 ROUND 2 (2026-12-06, night regrade): hemi sky/ground/fog
    // lifted ~2x so the Lambert surfaces (boulders, path, bowl, lake shore)
    // stop reading as black silhouettes. The twoTone ground is NOT moved by
    // these (twoTone ignores hemi/point lights); its lift is nightLitK /
    // nightShadeK in tune.ts, applied in world.ts.
    top: "#1a224e", hor: "#2c3a6e", skyCurve: [0.0, 0.5, 0.6], fog: "#26304f", fogNear: 30, fogFar: 400, sunDisc: "#d8e0f0",
    sunCol: "#c8d8f8", sunI: 1.5, sky: "#33427a", ground: "#4a4460", hemiI: 1.2,
    bias: -0.0003, normalBias: 0.02,
  },
  dawn: {
    az: 75, el: 18,
    // RICKSTYLE: warmer, more saturated dawn so the turquoise lake pops.
    lit: [1.65, 1.25, 0.85], shade: [0.32, 0.30, 0.38], lift: [0.14, 0.12, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.82], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.94, 0.9, 0.84],
    blob: [0.5, 0.46, 0.42], actorShadow: true,
    top: "#7a90b8", hor: "#e8b890", skyCurve: [0.0, 0.5, 0.6], fog: "#c8b8a8", fogNear: 35, fogFar: 450, sunDisc: "#ffe0b0",
    sunCol: "#ffe0a8", sunI: 2.6, sky: "#b8c0d0", ground: "#5a5044", hemiI: 0.8,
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
    // FIX ROUND 1: the night sky was near-black and the lake near-black,
    // so S02 was 70% empty dark. Horizon band lifted, water lifted to a
    // readable deep teal (still dark, still night).
    // VISUAL FIX 8 ROUND 2 (2026-12-06, night regrade): the sky sphere is
    // a raw shader (untone'd stops, no light touches it), so the stops ARE
    // the sky brightness. Old stops rendered at lum ~15-30 (zenith #0a0e26
    // to horizon #1c2a52): the whole top half of every night wide shot
    // counted as dark. New stops render at lum ~27-69 (darker overhead,
    // brighter toward the moonlit horizon), still clearly night, never
    // daylight. The ridge (paint.ts) is kept darker than the horizon so
    // the silhouette holds.
    sky: { c: ["#232c55", "#2c3a6e", "#35447c", "#28345e", "#141a38"], e: [0, 3, 8, 16, 40] },
    water: { near: "#14444e", mid: "#0f3a44", far: "#0a2830", crest: "#4aa8a0", trough: "#081820", glint: "#6ac8c0", shade: [0.3, 0.35, 0.4] },
    cloud: { lit: "#2a3454", mid: "#1c2440", shade: "#121830" },
    bounce: [0.02, 0.02, 0.04],
    sat: 1.12,
  },
  dawn: {
    sky: { c: ["#e8b890", "#d8a880", "#a88898", "#7a90b8", "#5a6a98"], e: [0, 3, 8, 16, 40] },
    water: { near: "#2ac8b8", mid: "#1fb8a8", far: "#14988c", crest: "#8af0e0", trough: "#0f7a6e", glint: "#e0fff8", shade: [0.5, 0.55, 0.5] },
    cloud: { lit: "#f0d8b8", mid: "#c8a890", shade: "#8a7a88" },
    bounce: [0.05, 0.04, 0.02],
    sat: 1.15,
  },
};
