// Tweakpane dev panel for the Kawah Ijen visual-fix round (TEST ONLY).
// NEVER import this module from the production composition (IjenShort):
// the panel mounts a DOM pane, and any render that mounts it shows the pane
// UI in the frame. Mount it only from the dev-only IjenDev composition
// (Root.tsx) while tuning in Remotion Studio, or from a test still.
// The panel binds to the shared `ijenTune` object (tune.ts); the production
// scene reads that same object, so slider changes retune the live render.
// Verified mechanism: remotion-tests-tweakpane (panel changes render params,
// low vs high preset luminance 6.50 -> 78.57). Tweakpane 4.0.5.
import { Pane } from "tweakpane";
import { ijenTune, DEFAULT_TUNE, type IjenTune } from "./tune";

// Tweakpane 4.0.5 ships .d.ts that import from `@tweakpane/core`, which is
// NOT installed (and not a declared dependency), so `Pane` loses its inherited
// methods in the type system even though they exist at runtime (verified in
// tweakpane.js: addBinding x5). Dev-only file: the panel is cast once to the
// minimal structural API used here; the runtime behaviour is unchanged.
type PaneApi = {
  addBinding<T, K extends keyof T>(obj: T, key: K, opts: { label: string; min: number; max: number; step: number }): unknown;
  addButton(opts: { title: string }): { on(event: "click", cb: () => void): unknown };
  refresh(): void;
};

/** Create the dev panel bound to `params` (defaults to the shared object). */
export function createIjenDevPanel(params: IjenTune = ijenTune): Pane {
  const pane = new Pane({ title: "Ijen visual-fix 8 (dev only)", expanded: true }) as unknown as PaneApi;
  pane.addBinding(params, "moonFillI", { label: "Moon fill", min: 0, max: 160, step: 1 });
  pane.addBinding(params, "warmBounceI", { label: "Warm bounce", min: 0, max: 60, step: 1 });
  pane.addBinding(params, "wallFillI", { label: "Wall fill", min: 0, max: 4, step: 0.01 });
  pane.addBinding(params, "flameLean", { label: "Flame lean", min: 0, max: 2, step: 0.05 });
  pane.addBinding(params, "flameWidth", { label: "Flame width", min: 0.5, max: 1.8, step: 0.05 });
  pane.addBinding(params, "beatPulseK", { label: "Beat pulse", min: 0, max: 1.5, step: 0.05 });
  pane.addBinding(params, "hazeK", { label: "Haze", min: 0, max: 2, step: 0.05 });
  // VISUAL FIX 8 ROUND 2 (night regrade): twoTone ground multipliers,
  // night only. Lit = the crater-floor brightness lever (twoTone ignores
  // hemi/point lights); Shade = the shadowed-surface lever.
  pane.addBinding(params, "nightLitK", { label: "Night lit x", min: 0.5, max: 4, step: 0.05 });
  pane.addBinding(params, "nightShadeK", { label: "Night shade x", min: 0.5, max: 4, step: 0.05 });
  pane.addButton({ title: "Reset to final tuned values" }).on("click", () => {
    Object.assign(params, DEFAULT_TUNE);
    pane.refresh();
  });
  return pane as unknown as Pane;
}

export function disposeIjenDevPanel(pane: Pane): void {
  pane.dispose();
}
