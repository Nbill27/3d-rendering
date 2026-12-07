// "TRULEK JAWA - Burung yang Dinyatakan Punah 2026" - 60.00 s vertical short
// (1800 f, frame table LOCKED 2026-12-07 dari Whisper VO wowo; 129 kata, 14 segmen).
// 12-shot board 2026-12-07 (story.ts): every shot has a MOVING camera
// (wowo: "not a slideshow"). B10 (f1200-1349) is the 1939 photo card
// (PhotoCard.tsx, the Naturalis specimen photo, sepia); no 3D world in
// B10. B12 (f1500-1799) is the sunset pull-out over the 3D world, with
// the comment question and the INFOIN AJA mark fading in at f1740.
// in the flat-characters-in-a-3D-toon-world style (same engine as the Kawah Ijen Ricks build).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (one big
// narration word at the lower third, place label top) is an HTML overlay, not
// part of the 3D world. Ricks Clips subtitle style, FULL RICKS (wowo 2026-12-07 07:32):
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
import { TOTAL, SHOTS, shotAt, dofAt, LABEL_FRAMES } from "./story";
import { WORDS } from "./words";
import { PhotoCard } from "./PhotoCard";

export const TRULEK_FRAMES = TOTAL;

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

/** Trulek Jawa text system (Full Ricks, wowo 2026-12-07 07:32).
 * - Top label: "JAWA • 1939", 44px Poppins ExtraBold, white on a
 *   transparent black pill, top centre. WOWO RULE 2026-12-03 22:21: the label
 *   shows ONLY in the first 4-5 s (long text = 5 s, short = 4 s), then never
 *   again in the whole video. This label is short text (11 chars), so
 *   LABEL_FRAMES = 120 (4 s).
 * - Word-by-word narration subtitle: WordSub above, one BIG word at a time,
 *   white with thick black outline, NO pill, centred ~72% from the top.
 * - Big keywords: DELETED (Full Ricks). Ricks has no separate keyword text;
 *   the narration word itself is the big text.
 * - The B12 comment question is an HTML overlay on the 3D sunset
 *   (ClosingOverlay, fades in at f1740, after the last spoken word), NOT
 *   part of the narration subtitle.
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
        JAWA • 1939
      </div>
    </AbsoluteFill>
  );
};

/** Closing overlay (B12, f1740-1799): the comment question and the channel
 * mark, fading in at f1740 after the last spoken word, over the 3D sunset
 * pull-out (not on a separate end card; the board has none). Layout
 * (1080x1920): the question sits at ~1560, clear of the subtitle word
 * zone at 1340-1440 (the CTA words still run in B12); the channel mark
 * sits at ~1760. Retention fix 2026-12-07 14:00: the question is WHITE
 * (was yellow #FFD60A) at 64px (was 52px). Yellow on the orange B12
 * sunset is weak (adjacent hues, similar brightness); white has the
 * bigger luminance gap and matches the subtitle words (white + black
 * outline), which already read on this sunset. Same black stroke and
 * shadow, same position. No em dash. */
const ClosingOverlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1740) return null;
  const qOpacity = Math.max(0, Math.min(1, (f - 1740) / 15));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 64, lineHeight: 1.2, padding: "0 60px", opacity: qOpacity,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        Pernah dengar Trulek Jawa sebelumnya? Tulis di komentar.
      </div>
      <div style={{
        // Batch 8 fix 2026-12-07 (wowo 15:31): the mark was at top 1760 and
        // sat ON the third question line "komentar." in the batch 6 f1750
        // still (the question is 3 lines x 64px x 1.2 from top 1560, ending
        // ~1790). Moved to top 1830, below the question, 42 px bottom margin.
        position: "absolute", top: 1830, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 6, opacity: qOpacity,
      }}>
        INFOIN AJA
      </div>
    </AbsoluteFill>
  );
};

export const TrulekJawaShort: React.FC = () => {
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
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0A0F1E" }}>
      {f >= 1200 && f < 1350 ? (
        <PhotoCard />
      ) : (
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.2, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      )}
      <WordSub />
      <Overlays />
      <ClosingOverlay />
    </AbsoluteFill>
  );
};
