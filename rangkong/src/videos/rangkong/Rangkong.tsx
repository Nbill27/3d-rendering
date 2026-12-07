// "RANGKONG GADING, BURUNG PENJAGA HUTAN YANG DIBURU MANUSIA" - 60.00 s vertical short
// (1800 f, frame table LOCKED 2026-12-07 dari Whisper VO Kira; TEST ONLY, jangan upload.)
// in the flat-characters-in-a-3D-toon-world style (same engine as the Kawah Ijen video).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (one big
// narration word at the lower third, place label top, KRITIS text in shot 9)
// is an HTML overlay, not part of the 3D world. Ricks Clips subtitle style
// (Full Ricks, wowo 2026-12-06): one narration word at a time, BIG, white
// with thick black outline, NO pill, centred at ~72% from the top of the
// frame. Big keywords are DELETED (Ricks has no separate keyword text; the
// narration word itself is the big text).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, SHOTS, shotAt, dofAt, LABEL_FRAMES, LABEL_START, LABEL_TEXT, KRITIS_START, ENDCARD_START, ENDCARD_TEXT } from "./story";
import { WORDS } from "./words";

export const RANGKONG_FRAMES = TOTAL;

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

/** Grade preset per light phase: morning = warm morning, tense/dark = smoke,
 *  carve = charred, ruin = golden haze. */
const GRADE_FOR_PHASE = { morning: "morning", tense: "smoke", carve: "charred", ruin: "golden", dark: "smoke" } as const;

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
  gradeFor(fx.grade, GRADE_FOR_PHASE[light]);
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

/** Ricks Clips subtitles, Full Ricks (wowo, test only). One narration word at
 *  a time, BIG, white with thick black outline, NO pill, centred ~72% from
 *  the top. Word timing is words.ts (from Whisper timings of the real Kira
 *  VO); do NOT touch words.ts. During the 0.5 s gaps between sentences
 *  nothing is shown. Font size 96px base, auto-shrinking so a long word stays
 *  within ~46% of the frame width. No em dash. */
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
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

/** Top place label: "SUMATRA • KALIMANTAN", 44px Poppins ExtraBold, white on
 *  a transparent black pill, top centre. WOWO RULE 2026-12-03 22:21: the
 *  label shows ONLY in the first 4-5 s, then never again. RETENSI 7 Des 2026:
 *  STORYBOARD.md moves it to f51-171 (4 s, after 1.7 s of pure close-up, so
 *  the grab frame is never covered by the label). No em dash. */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  if (f < LABEL_START || f >= LABEL_START + LABEL_FRAMES) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 36, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", background: "rgba(0,0,0,0.45)", borderRadius: 8, padding: "10px 22px",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 44, lineHeight: 1.1, letterSpacing: 2,
      }}>
        {LABEL_TEXT}
      </div>
    </AbsoluteFill>
  );
};

/** Shot 9 screen text (STORYBOARD.md): "KRITIS" big + "CRITICALLY
 *  ENDANGERED" small below it, white with black outline, right side of the
 *  frame (the bird sits left of centre in shot 9). Appears when the word
 *  "Kritis" is spoken (f1288, 42.92 s) and stays until the end of shot 9
 *  (f1386). Pops in with a small scale-in. No em dash. */
const KritisText: React.FC = () => {
  const f = useCurrentFrame();
  if (f < KRITIS_START || f >= 1387) return null;
  const pop = Math.min(1, (f - KRITIS_START) / 8);
  const scale = 0.7 + 0.3 * pop;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "flex-end", paddingTop: 660, paddingRight: 60, pointerEvents: "none" }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "right center", textAlign: "right" }}>
        <div style={{
          color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 120, lineHeight: 1,
          WebkitTextStroke: "7px #0B0B0B", paintOrder: "stroke fill",
          textShadow: "8px 8px 0 #0B0B0B",
        }}>
          KRITIS
        </div>
        <div style={{
          color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 40, lineHeight: 1.2, letterSpacing: 1,
          WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
          textShadow: "4px 4px 0 #0B0B0B", marginTop: 8,
        }}>
          CRITICALLY ENDANGERED
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Shot 11 end card (STORYBOARD.md, RETENSI 7 Des 2026, wowo picked 14:08):
 *  the comment question as on-screen text during the final hold f1740-1799
 *  (60 f = 2.0 s), fade-in over 10 frames, white with thick black outline,
 *  centred lower-middle (paddingTop 1450: ~75.5-82.7% of the frame). NOT
 *  narration: the script, frame table, words.ts and VO are untouched. The
 *  bird has already vanished behind the canopy by then (fade11 ends f1760),
 *  so the text never covers it; no subtitle is active in the window (the
 *  last word ended f1684). Same pattern as KritisText. No em dash. */
const EndCardText: React.FC = () => {
  const f = useCurrentFrame();
  if (f < ENDCARD_START || f >= TOTAL) return null;
  const fade = Math.min(1, (f - ENDCARD_START) / 10);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1450, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", maxWidth: 980, padding: "0 16px", opacity: fade,
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 60, lineHeight: 1.15, letterSpacing: 0.5,
        WebkitTextStroke: "4px #0B0B0B",
        paintOrder: "stroke fill",
        textShadow: "6px 6px 0 #0B0B0B",
      }}>
        {ENDCARD_TEXT}
      </div>
    </AbsoluteFill>
  );
};

export const RangkongShort: React.FC = () => {
  // Don't render until the bundled Poppins font is actually loaded,
  // otherwise the first frames fall back to Arial and the stills lie.
  const [fontHandle] = useState(() => delayRender("Loading Poppins subtitle font"));
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; continueRender(fontHandle); } };
    Promise.all([
      document.fonts.load('800 100px "Poppins"'),
    ]).then(finish).catch(finish);
    return () => { done = true; };
  }, [fontHandle]);
  return (
    <AbsoluteFill style={{ background: "#7fb2d9" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      <WordSub />
      <Overlays />
      <KritisText />
      <EndCardText />
    </AbsoluteFill>
  );
};
