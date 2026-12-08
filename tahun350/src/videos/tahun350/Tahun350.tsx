// "350 TAHUN - Benarkah Indonesia Dijajah Belanda 350 Tahun?" - 73.00 s vertical short
// (2190 f, frame table LOCKED 2026-12-08 dari Whisper VO wowo; 158 kata, 13 kalimat).
// 24-shot board 2026-12-08 (story.ts): every shot has a MOVING camera
// (wowo: "not a slideshow"). S24 (f2130-2189) is the end card over the
// classroom, with the comment question and the INFOIN AJA mark fading in
// at f2130. NO photo card in this video (no real photo is used); the
// "BUKAN 350 TAHUN" stamp in S20 is a rubber stamp drawn from code.
// NO place/year label on top: the giant "350" on the textbook in S01 is
// the hook number and the start label in substance; year numerals appear
// as data on the timeline and the map, tied to spoken sentences.
// in the flat-characters-in-a-3D-toon-world style (same engine as the Trulek Jawa Ricks build).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (one big
// narration word at the lower third) is an HTML overlay, not part of the 3D
// world. Ricks Clips subtitle style, FULL RICKS (wowo 2026-12-07 07:32):
// one narration word at a time, BIG, white with thick black outline, NO pill,
// centred at ~72% from the top of the frame. Big keywords are DELETED (Ricks has
// no separate keyword text; the narration word itself is the big text).
// No em dash.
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
import { TOTAL, SHOTS, shotAt, dofAt } from "./story";
import { WORDS } from "./words";

export const TAHUN350_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Debug render of the ink pass: 0 = normal, 1 = ink mask only, 2 = world normal buffer.
 *  Passed as an input prop (--props '{"inkDebug":2}') for diagnostic stills; default 0. */
const inkDebug = (): number => ((getInputProps() as { inkDebug?: number }).inkDebug ?? 0);

const makeBloom = () => {
  // Ricks fix item 12: the threshold was 1.0, so nothing ever bloomed and
  // no glow spilled onto nearby surfaces. At 0.55 the fire, the sun disc
  // and the lamp-lit areas spill onto the mud and reeds (Ricks candle and
  // torch shots always spill). Grain stays OFF (toggles grain: false);
  // the fresh Ricks study shows no grain and no vignette.
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.85, luminanceThreshold: 0.55, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.8 });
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
  useEffect(() => () => { fx.ink.dispose?.(); }, [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.ink ? <primitive object={fx.ink} /> : <></>}
      {on.lens && on.pre ? <primitive object={fx.lens.pre} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} /> : <></>}
      <primitive object={fx.tone} />
      {on.grade ? <primitive object={fx.grade} /> : <></>}
      {on.grain ? <primitive object={fx.grain} /> : <></>}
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
  gradeFor(fx.grade, light === "dawn" ? "morning" : light === "day" ? "day" : light === "dusk" ? "golden" : "smoke");
  // Batch 1e approach change (S01 hook): three texture/material rounds
  // proved the "350" washout lives downstream of the book (the grade
  // curve lifts the ink and the bloom spills the white page onto the
  // digits; measured 114,92,71 vs drawn #2A0805). Shot 1 is an unlit 2D
  // card already, so it renders with NO grade and NO bloom and the ink
  // stays as drawn. Every other shot keeps the full post chain.
  if (id === 1) { fx.grade.amount = 0; fx.bloom.intensity = 0; }
  else { fx.bloom.intensity = 0.85; }
  fx.grain.seed = f;
  fx.ink.debug = dbg;
  return (
    <>
      <primitive object={world.root} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

/** Ricks Clips subtitles, FULL RICKS (wowo 2026-12-07 07:32): one narration
 * word at a time, BIG, white with thick black outline, NO pill, centred at
 * ~72% from the top of the frame. Word timing is words.ts (generated from
 * Whisper timings of wowo's real VO); do NOT touch words.ts. During the 0.5 s
 * gaps between sentences nothing is shown. Font size 96px base, auto-shrinking
 * so a long word stays within ~46% of the frame width. One word at a time only.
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

/** Closing overlay (S24, f2130-2189): the comment question and the channel
 * mark, fading in at f2130 after the last spoken word (f2129), over the
 * classroom end card. Layout (1080x1920): the question sits at ~1560, clear
 * of the subtitle word zone at 1340-1440; the channel mark sits at ~1830.
 * The question is WHITE at 64px with the same black stroke and shadow as
 * the subtitle words. No em dash. */
const ClosingOverlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 2130) return null;
  const qOpacity = Math.max(0, Math.min(1, (f - 2130) / 15));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: 1500, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        // Batch 1c fix: at 56 px the question wrapped to 3 lines (it
        // reads as a wall of text at the end card); at 46 px it fits on
        // 2 lines in the 1000 px container. Top stays 1500, the INFOIN
        // AJA mark stays at 1870, no overlap.
        fontSize: 46, lineHeight: 1.2, padding: "0 40px", opacity: qOpacity,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        Menurutmu, fakta sejarah Indonesia apa lagi yang perlu kita ketahui? Tulis di komentar.
      </div>
      <div style={{
        position: "absolute", top: 1870, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 6, opacity: qOpacity,
      }}>
        INFOIN AJA
      </div>
    </AbsoluteFill>
  );
};

export const Tahun350Short: React.FC = () => {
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
    <AbsoluteFill style={{ background: "#0A0F1E" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      <WordSub />
      <ClosingOverlay />
    </AbsoluteFill>
  );
};
