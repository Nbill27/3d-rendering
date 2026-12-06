// Ijen tuning params (VISUAL FIX 8, 2026-12-06): single source of truth for
// the light / flame values tuned during this round. The production scene
// (world.ts / lights.ts) reads this object every frame; the Tweakpane dev
// panel (devPanel.ts, dev composition ONLY, never mounted in IjenShort)
// binds to the same object, so a slider drag in Studio retunes the live
// render. Headless stills use the defaults below = the final tuned values.
// Tweakpane is a dev tool only: no Pane is ever created by production code.
export interface IjenTune {
  /** Dim blue moon fill over the crater floor (world.ts moonFillLight). */
  moonFillI: number;
  /** Warm bounce light on the crater floor under the fire (world.ts craterBounce). */
  warmBounceI: number;
  /** Cool fill aimed at the crater bowl's OUTER wall (south side), so the
   *  wall reads as dark rock instead of a black void and the rim stops
   *  drawing a hard black cut across the lake shots (seam diagnosis
   *  2026-12-06: the S01/S03/S10 line is the bowl's near rim, bright lake
   *  above, unlit outer wall below; it is NOT ink and NOT DOF). */
  wallFillI: number;
  /** Flame tongue lean multiplier (world.ts mkFlame / flickerFlames). */
  flameLean: number;
  /** Flame tongue width multiplier (world.ts mkFlame). */
  flameWidth: number;
  /** Beat pulse strength on the fire glow (0 = no pulse, 1 = full). */
  beatPulseK: number;
  /** Atmospheric fog sprites opacity multiplier (world.ts haze sprites). */
  hazeK: number;
  /** VISUAL FIX 8 ROUND 2 (2026-12-06, night regrade): multiplier on
   *  LIGHTS.night.lit, applied in world.ts update() at night ONLY. The
   *  crater floor is a twoTone material: hemi + point lights do NOTHING
   *  for it (indirectDiffuse = 0, see shade.ts), and its sunTerm is ~1
   *  (the floor is lit by the camera-relative moon, not shadowed), so
   *  `lit` is the ONLY lever that moves the ground. 4 rounds of raising
   *  hemi/moonFill/ground-albedo never moved the dark fraction because
   *  none of them touch the lit path. Effective night lit = base x this:
   *  [0.56,0.62,1.0] x 3.1 = [1.74,1.92,3.10]. Dawn is untouched (its own
   *  LIGHTS.dawn.lit). Iter 2: 2.7 -> 3.1 (S11 bottom ground still ~30 lum,
   *  S05 foreground ground dark blotches). */
  nightLitK: number;
  /** VISUAL FIX 8 ROUND 2: multiplier on LIGHTS.night.shade AND night.lift
   *  (the twoTone shaded path: surfaces whose sunTerm is 0, e.g. ground in
   *  boulder shadow, vent mouths, trunk backs). Effective night shade =
   *  [0.17,0.19,0.36] x 2.0 = [0.34,0.38,0.72]; lift = [0.10,0.11,0.18] x
   *  2.0 = [0.20,0.22,0.36]. Night only; dawn untouched. */
  nightShadeK: number;
}

/** FINAL TUNED VALUES, 2026-12-06 (visual fix 8 round). Proven by the
 *  12 local stills in remotion/stills/visual-fix8/ (see QA_VISUAL_FIX8_LOCAL.md).
 *  moonFill 120 (round 2: 26 was too weak at 20 m with decay 2; round 4:
 *  80 still left the night wide shots S02/S06/S11 at 66-80% dark, so 120
 *  + a lighter ground base): lifts the night floor out of black without
 *  washing the fire. warmBounce 20: warm pool under the fire
 *  field, keeps the blue fire the coldest light in the frame. wallFill
 *  3.0 (round 3: 1.1 left the bowl's FAR wall inner surface at lum 7-17,
 *  still a black cut; ablation PROVED the dark band IS the bowl's far
 *  wall, not the lake/inner disc/shadow. The far wall faces away from the
 *  sun (ndl < 0) and its craterWallTex was dark (linear albedo ~0.01: the
 *  red test at wallFill 20 only moved it R 7 -> 15), so the texture was
 *  lightened ~4x in two steps AND the fill raised to 3.0; together they
 *  lift the wall to dark rock ~lum 45-60. The near wall is also lit by
 *  this fill but did not move when it went 1.1 -> 2.0 (its brightness
 *  comes from the fire glow), so 3.0 is safe: re-measure it after any
 *  further change).
 *  flameWidth 1.0 are the multipliers on top of the rewritten flameTongue
 *  (texture lean variants -1.5..1.5, world lean range +/-0.85, tongue
 *  width 0.20-0.30h; round 2: wider/leaner merged the field into a wall).
 *  throbs on every 2nd librosa beat (~0.81 s) without strobing.
 *  hazeK 1.0: haze sprites at 0.10-0.16 opacity in the dark zones.
 *  VISUAL FIX 8 ROUND 2 (2026-12-06): nightLitK 3.1, nightShadeK 2.0,
 *  hazeK 1.4. Tuned by iterative headless still renders (S02 f234 as the
 *  probe: dark<30 65.8% -> target <40%) because the subagent has no live
 *  Studio/Tweakpane browser; the sliders in devPanel.ts bind these same
 *  fields, so the values can still be re-tuned live in Studio. Effective
 *  night values: lit [1.74,1.92,3.10], shade [0.34,0.38,0.72], lift
 *  [0.20,0.22,0.36]; sky stops + ridge palette brightened in lights.ts /
 *  paint.ts alongside (see those files). Iter 2 (same day): nightLitK
 *  2.7 -> 3.1, ridge night bot colours +~10%, dark patches 0.38 -> 0.28
 *  at night (S11 mid-zone ridge still 59.7% dark after iter 1). */
export const ijenTune: IjenTune = {
  moonFillI: 120,
  warmBounceI: 20,
  wallFillI: 3.0,
  flameLean: 1.0,
  flameWidth: 1.0,
  beatPulseK: 0.8,
  hazeK: 1.4,
  nightLitK: 3.1,
  nightShadeK: 2.0,
};

export const DEFAULT_TUNE: IjenTune = { ...ijenTune };
