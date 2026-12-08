// "UJANGKEJU DAN BAJU KDM" - 97.00 s vertical short (LOCKED)
// (2910 f, frame table LOCKED 2026-12-08 from wowo's VO Whisper timings;
// VO wowo received, 245 words, 31 lines).
// 35-shot board 2026-12-08 (story.ts): mostly STATIC cameras with a slow
// Ken Burns drift (Ricks standard: not a slideshow, not constant gliding).
// S35 (f2818-2909) is the end card over the house exterior at dusk, with
// the share/follow CTA and the INFOIN AJA mark fading in at f2895, after the
// last word ends (f2894), so the CTA never coexists with a subtitle word.
// Place label "JAWA BARAT" first 4s only (f0-119), then gone.
// in the flat-characters-in-a-3D-toon-world style (same engine as the 350 Tahun Ricks build).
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

export const UJANGKEJU_FRAMES = TOTAL;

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
  const gradeKey = light === "dawn" ? "morning" : light === "day" ? "day" : light === "dusk" ? "golden" : "smoke";
  gradeFor(fx.grade, gradeKey);
  // Fix round 2 (batch 1b): the phone ink washout is a pipeline problem,
  // not a texture problem. The light card backgrounds sit above the bloom
  // threshold (0.55), so the ADD bloom bleeds bright light over the dark
  // ink and veils it pale grey, and the grade lifts the darks. Per the
  // 350 Tahun S01 precedent, phone-card shots render with no bloom, and
  // the lightest cards with no grade either. S22/S25 janda face blowout
  // gets the same bypass at half grade.
  // Fix round 1h: S29 joins the phone-card list (it is a phone-card shot now,
  // same as S08); without this the bloom would veil the viewfinder card.
  const PHONE_CARD_SHOTS = [2, 8, 10, 11, 19, 27, 29, 30, 31, 33];
  const LIGHTEST_CARD_SHOTS = [2, 27, 31, 33];
  if (PHONE_CARD_SHOTS.includes(id)) {
    fx.bloom.intensity = 0;
    fx.grade.amount = LIGHTEST_CARD_SHOTS.includes(id) ? 0 : GRADE_STRENGTH[gradeKey];
  } else if (id === 22 || id === 25) {
    fx.bloom.intensity = 0;
    fx.grade.amount = 0.5;
  } else {
    fx.bloom.intensity = 0.85;
    fx.grade.amount = GRADE_STRENGTH[gradeKey];
  }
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
 * ~72% from the top of the frame. Word timing is words.ts (LOCKED 2026-12-08, real faster-whisper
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
  // Fix round 1e: the caption layer is a DOM overlay rendered after the
  // ThreeCanvas, so it was never behind the phone plane; the missing words
  // in S10/S11/S26/S27 are Whisper inter-word gaps at the locked mids
  // (S10 f803: 26.58-26.84; S11 f912: 30.28-30.60; S26 f2111: 70.36-70.68;
  // S27 f2205: 73.38-73.68), not a layering bug. The explicit zIndex below
  // makes the stacking bulletproof, and the S30 lift moves the word off the
  // counter art: at paddingTop 1100 the word spans screen y 57.3-62.7%,
  // over the dark wood band (50.6-62.3%), clear of the counter art
  // (62.3-73.9%) and the shelves above it. Wording and timing unchanged.
  const id = shotAt(f).id;
  const padTop = id === 30 ? 1100 : 1340;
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

/** Closing overlay (S35, f2818-2909): the share/follow CTA and the channel
 * mark, fading in at f2895 (after the last word "selanjutnya." ends f2894,
 * so the CTA never coexists with a subtitle word), over the house
 * exterior end card. Layout (1080x1920): the CTA sits at ~1480, clear
 * of the subtitle word zone at 1340-1440; the channel mark sits at ~1800.
 * Fix round 1e: both are now bold Full Ricks style (CTA 60px, 5px stroke,
 * 6px shadow; mark 56px with the same thick black stroke and shadow),
 * so they read against the brown yard instead of faint grey type. The
 * CTA is WHITE. No em dash.
 * Fix round 1f: the mark is still modest and low contrast at f2905, so
 * it goes bigger and heavier (84px, 6px stroke, 7px shadow, letter
 * spacing 10) while the CTA stays 60px. Top 1800 unchanged: the mark
 * spans about 1800-1900, still inside the frame.
 * Fix round 1h: batch 1g QA (79, PASS min, regressed from 81) found the CTA
 * readable but NOT bold, thin grey-white, low contrast over the fence and
 * tufts, with the centre fence post overlapping the mark. The CTA goes
 * bolder too: 76px, 8px stroke, 9px shadow; the mark goes to 96px, 8px
 * stroke, 10px shadow. Tops (1480 / 1800) and the f2895 fade-in are
 * unchanged; the mark now spans about 1800-1915, still inside the frame.
 * Worker B gates the front fence OFF in S35, so the CTA band is clear. */
const ClosingOverlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 2818) return null;
  const qOpacity = Math.max(0, Math.min(1, (f - 2895) / 15));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11 }}>
      <div style={{
        position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 76, lineHeight: 1.2, padding: "0 40px", opacity: qOpacity,
        WebkitTextStroke: "8px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "9px 9px 0 #0B0B0B",
      }}>
        Share dan follow untuk kisah bahagia selanjutnya.
      </div>
      <div style={{
        position: "absolute", top: 1800, left: 0, right: 0, textAlign: "center",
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

/** Place label (S01 only, f0-119): "JAWA BARAT" at the top of the frame,
 * then gone. White at 40px, same black stroke as the subtitles. */
const PlaceLabel: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 119) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        position: "absolute", top: 90, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 8,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        JAWA BARAT
      </div>
    </AbsoluteFill>
  );
};

export const UjangkejuShort: React.FC = () => {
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
