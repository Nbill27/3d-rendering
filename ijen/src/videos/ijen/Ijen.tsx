// "KAWAH IJEN, API BIRU - Kenapa Api di Kawah Ijen Biru?" - 57.87 s vertical short
// (1736 f, frame table LOCKED 2026-12-06 dari Whisper VO Kira; relock
// setelah VO Kira nyata diterima. TEST ONLY, jangan upload.)
// in the flat-characters-in-a-3D-toon-world style (same engine as the Candi Sukuh video).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (one big
// narration word at the lower third, place label top) is an HTML overlay, not
// part of the 3D world. Ricks Clips subtitle style, CORRECTED 2026-12-06
// (wowo, test only, Full Ricks): one narration word at a time, BIG, white
// with thick black outline, NO pill, centred at ~72% from the top of the
// frame. The first study was WRONG: what looked like a small white subtitle
// at the top was YouTube auto-CC, not part of the video. Big keywords are
// DELETED (Ricks has no separate keyword text; the narration word itself is
// the big text), wowo chose "Full Ricks" 2026-12-06 21:41.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { warmRapier } from "./rapierChunk";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, SHOTS, shotAt, dofAt, LABEL_FRAMES } from "./story";
import { WORDS } from "./words";

export const IJEN_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Debug render of the ink pass: 0 = normal, 1 = ink mask only, 2 = world normal buffer.
 *  Passed as an input prop (--props '{"inkDebug":2}') for diagnostic stills; default 0. */
const inkDebug = (): number => ((getInputProps() as { inkDebug?: number }).inkDebug ?? 0);

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const dbg = useMemo(inkDebug, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.morning, GRADE_STRENGTH.morning),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : <></>}
      {on.lens && on.pre ? <primitive object={fx.lens.pre} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : <></>}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : <></>}
      {on.grain ? <primitive object={fx.grain} dispose={null} /> : <></>}
    </EffectComposer>
  ), [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  const id = shotAt(f).id;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const light = SHOTS[id - 1].light;
  gradeFor(fx.grade, light === "dawn" ? "morning" : "smoke");
  fx.grain.seed = f;
  fx.ink.debug = dbg;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

/** Ricks Clips subtitles, CORRECTED 2026-12-06 (wowo, Ijen test ONLY, NOT
 * the INFOIN AJA production karaoke spec). Re-measured from the real Ricks
 * video VS1Z_Q-Klt8 at 7 sample points: the burned-in narration word sits in
 * the LOWER THIRD of the 9:16 frame (top edge ~70%, bottom edge ~74-75%,
 * centre ~72% from the top), ONE word at a time following the narration,
 * BIG (letter height ~4-5% of frame height), bold white with a THICK black
 * outline, NO black pill/box behind it. There is NO separate big keyword
 * text and NO place label in Ricks; the narration word itself is the big
 * text. (The first study mistook YouTube auto-CC, small white text on a
 * semi-transparent black box at 1-5% from the top, for the video subtitle;
 * that is why the old WordSub was a small 40px pill at the very top, which
 * wowo rightly rejected 2026-12-06: "subtitle di atas banget", similarity
 * 6/10.) Word timing is words.ts (generated from Whisper timings of the real
 * Kira VO); do NOT touch words.ts. During the 0.5 s gaps between sentences
 * nothing is shown. Font size 96px base, auto-shrinking so a long word stays
 * within ~46% of the frame width (Ricks long words span 30-45% of the
 * width). One word at a time only; Ricks sometimes shows two short words
 * ("a giant") but words.ts timing is per word, so that stays a known gap.
 * No em dash. */
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  // Base 96px, auto-shrink so a long word stays within ~500px (46% of 1080).
  // Poppins ExtraBold averages ~0.60em per character.
  const size = Math.min(96, Math.floor(500 / (Math.max(word.length, 1) * 0.6)));
  const stroke = Math.max(4, Math.round(size * 0.055));
  const drop = Math.max(5, Math.round(size * 0.075));
  // paddingTop 1340: top edge 69.8%, bottom edge ~75.2%, centre ~72.5% of 1920.
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1340, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", maxWidth: 1020, padding: "0 16px", whiteSpace: "nowrap",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: 1,
        WebkitTextStroke: `${stroke}px #0B0B0B`,
        paintOrder: "stroke fill",
        textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
      }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};

/** Kawah Ijen text system (Ricks Clips style CORRECTED, wowo 2026-12-06, test only).
 * - Top label: "IJEN • 02.00", 44px Poppins ExtraBold, white on a
 *   transparent black pill, top centre. WOWO RULE 2026-12-03 22:21 (corrected from
 *   3 s): the label shows ONLY in the first 4-5 s (long text = 5 s, short = 4 s),
 *   then never again in the whole video. This label is short text (11 chars), so
 *   LABEL_FRAMES = 120 (4 s). KEPT by wowo's own rule, even though Ricks has no
 *   place label; recorded as a remaining difference vs Ricks.
 * - Word-by-word narration subtitle: WordSub above, one BIG word at a time,
 *   white with thick black outline, NO pill, centred ~72% from the top.
 * - Big keywords: DELETED 2026-12-06 (wowo chose Full Ricks). Ricks has no
 *   separate keyword text; the narration word itself is the big text.
 * The S12 comment question is the narration itself, shown word by word at
 * ~72% from the top, so nothing is rendered under it.
 * No em dash anywhere. */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= LABEL_FRAMES) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 36, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", background: "rgba(0,0,0,0.45)", borderRadius: 8, padding: "10px 22px",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 44, lineHeight: 1.1, letterSpacing: 2,
      }}>
        IJEN • 02.00
      </div>
    </AbsoluteFill>
  );
};

export const IjenShort: React.FC = () => {
  // Don't render until the bundled Poppins font is actually loaded,
  // otherwise the first frames fall back to Arial and the stills lie.
  // (Anton was only used by the deleted ShotText keywords.)
  const [fontHandle] = useState(() => delayRender("Loading Poppins subtitle font"));
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; continueRender(fontHandle); } };
    Promise.all([
      document.fonts.load('800 100px "Poppins"'),
    ]).then(finish).catch(finish);
    return () => { done = true; };
  }, [fontHandle]);
  // Rapier WASM pre-warm (fix-8, S10 physics chunk): the render waits for the
  // WASM, but a failure NEVER blocks it (finish on resolve AND on reject;
  // the chunk then uses its static settled pose). See rapierChunk.ts.
  const [wasmHandle] = useState(() => delayRender("Loading Rapier WASM"));
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; continueRender(wasmHandle); } };
    warmRapier().then(finish).catch(finish);
    return () => { done = true; };
  }, [wasmHandle]);
  return (
    <AbsoluteFill style={{ background: "#0A1230" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      <WordSub />
      <Overlays />
    </AbsoluteFill>
  );
};
