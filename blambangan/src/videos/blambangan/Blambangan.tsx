// "BLAMBANGAN: 80.000 JADI 8.000, KERAJAAN APA YANG LENYAP?" - 78.50 s vertical short (LOCKED)
// (2355 f, frame table LOCKED 2026-12-09 from wowo's VO Whisper timings;
// VO wowo received, 159 words, 13 lines).
// 24-shot board 2026-12-09 (story.ts): GAYA LAMA (preseden VOC, wowo 2026-12-09 10:37),
// kamera gliding 90 persen, halus dan bertujuan, satu gerakan per shot.
// Subtitle tetap Full Ricks (WordSub di bawah, tidak diubah).
// S24 (f2275-2354) is the end card over the Banyuwangi beach at dusk, with
// the "Tulis di komentar." CTA and the INFOIN AJA mark fading in at f2335, after the
// last word ends (f2334), so the CTA never coexists with a subtitle word.
// Place label "UJUNG TIMUR JAWA • 1478" first 4.47 s only (f0-134), then gone.
// in the flat-characters-in-a-3D-toon-world style (same engine as the Ujangkeju Ricks build).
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

export const BLAMBANGAN_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Debug render of the ink pass: 0 = normal, 1 = ink mask only, 2 = world normal buffer.
 *  Passed as an input prop (--props '{"inkDebug":2}') for diagnostic stills; default 0. */
const inkDebug = (): number => ((getInputProps() as { inkDebug?: number }).inkDebug ?? 0);

const makeBloom = () => {
  // Ricks fix item 12: the threshold was 1.0, so nothing ever bloomed and
  // no glow spilled onto nearby surfaces. At 0.55 the fire, the sun disc
  // and the lamp-lit areas spill onto nearby surfaces (Ricks candle and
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
  const gradeKey = light === "dawn" ? "morning" : light === "day" ? "day" : light === "dusk" ? "golden" : "smoke";
  gradeFor(fx.grade, gradeKey);
  // Blambangan has no phone-card shots (unlike Ujangkeju), so no bloom/grade
  // bypass list: every shot keeps the full post chain. The S19 question
  // card and the S15 panels are dark plates, safely below the bloom
  // threshold; the gold 17x in S01 is meant to glow.
  // Fix 1c: S14 drops to 0.65. The beach sand blew out to 253/255 under
  // the day sun and the bloom (threshold 0.55, radius 0.8) flooded the
  // thin leg strokes with sand brightness, so white trousers and dark
  // legs both merged with the sand. The sand is also darkened per-shot
  // in world.ts; the lower bloom is the second half of that fix.
  fx.bloom.intensity = id === 14 ? 0.65 : 0.85;
  fx.grade.amount = GRADE_STRENGTH[gradeKey];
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
 * ~72% from the top of the frame. Word timing is words.ts (LOCKED 2026-12-09, real faster-whisper
 * word timestamps from wowo's VO). During
 * the 0.5 s gaps between sentences nothing is shown. Font size 96px base,
 * auto-shrinking so a long word stays within ~46% of the frame width. One word
 * at a time only. No em dash. */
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
  const padTop = 1340;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: padTop, pointerEvents: "none", zIndex: 10 }}>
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

/** Closing overlay (S24, f2275-2354): the "Tulis di komentar." CTA and the channel
 * mark, fading in at f2335 (after the last word "komentar." ends f2334,
 * so the CTA never coexists with a subtitle word), over the dusk sea
 * end card. Layout (1080x1920): the CTA sits at ~1480, clear
 * of the subtitle word zone at 1340-1440; the channel mark sits at ~1800.
 * Both are bold Full Ricks style (CTA 76px, 8px stroke, 9px shadow;
 * mark 96px, 8px stroke, 10px shadow), so they read against the sea.
 * The CTA is WHITE. No em dash. */
const ClosingOverlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 2275) return null;
  const qOpacity = Math.max(0, Math.min(1, (f - 2335) / 15));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11 }}>
      <div style={{
        position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 76, lineHeight: 1.2, padding: "0 40px", opacity: qOpacity,
        WebkitTextStroke: "8px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "9px 9px 0 #0B0B0B",
      }}>
        Tulis di komentar.
      </div>
      <div style={{
        // Round 1e: top 1800 -> 1750 (the 96px mark was cut at the
        // bottom edge in batch 1c; 1750 + ~115px height ends at 1865,
        // inside the 1920 frame).
        position: "absolute", top: 1750, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 96, letterSpacing: 10, opacity: qOpacity,
        WebkitTextStroke: "8px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "10px 10px 0 #0B0B0B",
      }}>
        INFOIN AJA
      </div>
    </AbsoluteFill>
  );
};

/** Place label (S01 only, f0-134): "UJUNG TIMUR JAWA • 1478" at the top of the frame,
 * then gone. White at 40px, same black stroke as the subtitles. */
const PlaceLabel: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 134) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        position: "absolute", top: 90, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 8,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        UJUNG TIMUR JAWA • 1478
      </div>
    </AbsoluteFill>
  );
};

export const BlambanganShort: React.FC = () => {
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
      <PlaceLabel />
      <ClosingOverlay />
    </AbsoluteFill>
  );
};
