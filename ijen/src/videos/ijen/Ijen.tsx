// "KAWAH IJEN, API BIRU - Kenapa Api di Kawah Ijen Biru?" - 45.07 s vertical short
// (1352 f, frame table PROVISIONAL 2026-12-06, 3,7 kata/detik; DIKUNCI ULANG
// setelah VO Kira nyata diterima. TEST ONLY, jangan upload.)
// in the flat-characters-in-a-3D-toon-world style (same engine as the Candi Sukuh video).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (big
// keywords bottom centre, word-by-word subtitles top, place label top) is an
// HTML overlay, not part of the 3D world. Ricks Clips subtitle style
// (wowo 2026-12-06, test only): one narration word at a time at the top,
// small white text on a black pill; big keywords stay bottom centre.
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

/** on-screen text (big labels). Kinetic-word style, NO background box:
 *  Anton, white fill, thick black stroke + hard black drop shadow, so it reads over
 *  bright sky alike. No em dash anywhere (user rule). */
const ShotText: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f);
  if (!s.text) return null;
  const lines = s.text.split(" / ");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 200, pointerEvents: "none" }}>
      <div style={{ textAlign: "center", maxWidth: 1020, padding: "0 16px" }}>
        {lines.map((ln, i) => {
          // Long lines shrink so they fit on one line; short lines go huge.
          const size = ln.length > 18 ? (i === 0 ? 84 : 56) : (i === 0 ? 108 : 62);
          const stroke = Math.max(3, Math.round(size * 0.055));
          const drop = Math.max(4, Math.round(size * 0.075));
          return (
            <div key={i} style={{
              color: "#FFFFFF",
              fontFamily: '"Anton", "Archivo Black", "Arial Black", sans-serif',
              fontWeight: 400, // Anton / Archivo Black are single-weight black cuts
              fontSize: size, lineHeight: 1.08, letterSpacing: 1.5,
              WebkitTextStroke: `${stroke}px #0B0B0B`,
              paintOrder: "stroke fill",
              textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
            }}>
              {ln}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Ricks Clips subtitles (wowo 2026-12-06, Ijen test ONLY, NOT the INFOIN AJA
 * production karaoke spec): the single narration word spoken at this frame,
 * small white Poppins ExtraBold on a black pill at the TOP of the frame, one
 * word at a time, following the narration. Word timing is words.ts (generated
 * from audio/words_provisional.json, the same timing the frame table was built
 * from); the even split per word inside a VO segment was NOT used, because
 * the segment times in story.ts are rounded to 2 decimals and that drift put
 * the wrong word on screen at 5 of the 12 mid-still frames (checked
 * 2026-12-06: S05 "adalah" instead of "Ijen", S06 "punya" instead of "yang",
 * S10 "sudah" instead of "penambang", S11 "kilo" instead of "90", S12 "biru"
 * instead of "kamu"). With words.ts the word at every mid-still frame matches
 * the JSON exactly. When the real Kira VO arrives, regenerate words.ts from
 * Whisper timings at the same moment the frame table relocks. During the
 * 0.5 s gaps between sentences nothing is shown. The pill sits below the
 * "IJEN • 02.00" label while the label is up (first 120 frames), then at the
 * top. Big keywords stay bottom centre (ShotText, unchanged). No em dash. */
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: f < LABEL_FRAMES ? 122 : 36, pointerEvents: "none" }}>
      <div style={{
        color: "#FFFFFF", background: "rgba(0,0,0,0.78)", borderRadius: 6, padding: "8px 22px",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 40, lineHeight: 1.1, letterSpacing: 1,
      }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};

/** Kawah Ijen text system (Ricks Clips style, wowo 2026-12-06, test only).
 * - Top label: "IJEN • 02.00", 44px Poppins ExtraBold, white on a
 *   transparent black pill, top centre. WOWO RULE 2026-12-03 22:21 (corrected from
 *   3 s): the label shows ONLY in the first 4-5 s (long text = 5 s, short = 4 s),
 *   then never again in the whole video. This label is short text (11 chars), so
 *   LABEL_FRAMES = 120 (4 s).
 * - Word-by-word narration subtitle: WordSub above, one word at a time,
 *   small white text on a black pill at the top (below the label while it is up).
 * - Big keywords: ShotText, bottom centre, white with thick black outline.
 * The S12 comment question is NOT rendered under the keyword any more: the
 * closing question is the narration itself, shown word by word at the top,
 * so the small text under the keyword would stack and duplicate it.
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
  // Don't render until the bundled Anton label font is actually loaded,
  // otherwise the first frames fall back to Arial and the stills lie.
  const [fontHandle] = useState(() => delayRender("Loading Anton label font"));
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; continueRender(fontHandle); } };
    Promise.all([
      document.fonts.load('100px "Anton"'),
      document.fonts.load('800 100px "Poppins"'),
    ]).then(finish).catch(finish);
    return () => { done = true; };
  }, [fontHandle]);
  return (
    <AbsoluteFill style={{ background: "#0A1230" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      <ShotText />
      <WordSub />
      <Overlays />
    </AbsoluteFill>
  );
};
