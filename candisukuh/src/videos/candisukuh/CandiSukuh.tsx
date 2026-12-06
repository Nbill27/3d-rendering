// "CANDI SUKUH - Ada Piramida di Jawa? Ini Candi Sukuh" - 73.0 s vertical short
// (2190 f, frame table LOCKED 2026-12-06 from the measured VO with faster-whisper,
// same as Ratu Shima: VO 71.59 s, last word ends 71.10, hold CTA 1.90 s)
// in the flat-characters-in-a-3D-toon-world style (same engine as the Keumalahayati video).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (big labels)
// is an HTML overlay, not part of the 3D world. No big keyword overlays anywhere.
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

export const CANDISUKUH_FRAMES = TOTAL;
/** the comment question under the INFOIN AJA logo on the last shot (no em dash, per the user rule). */
const COMMENT_Q = ["Menurutmu, protes dalam bentuk batu,", "atau candi yang gagal megah?"];

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Debug render of the ink pass: 0 = normal, 1 = ink mask only, 2 = world normal buffer.
 *  Passed as an input prop (--props '{"inkDebug":2}') for diagnostic stills; default 0.
 *  Added 2026-12-06 for the wireframe-rectangles diagnosis (fix round 3 QA: the
 *  rectangles persist after the ink FrontSide change, so the next step is to read
 *  the normal buffer at S12 f1164 instead of guessing another fix). */
const inkDebug = (): number => ((getInputProps() as { inkDebug?: number }).inkDebug ?? 0);

/** Temporary diagnostic (2026-12-06): hide one scene part for a still render
 *  (--props '{"debugHide":"pyramid"}', one of pyramid | sky | lingga | clouds |
 *  lawu | sun), to find which part draws the wireframe rectangles above the
 *  pyramid top edge. Default "" = hide nothing. The noink test + the exact
 *  geometry probe both proved the bars are NOT post-processing and NOT any
 *  mesh the probe could see, so the elimination render hides one part at a
 *  time instead of guessing another fix. Remove after the rectangles are
 *  identified. */
const debugHide = (): string => ((getInputProps() as { debugHide?: string }).debugHide ?? "");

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
  const hide = useMemo(debugHide, []);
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
  world.setDebugHide(hide);
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const light = SHOTS[id - 1].light;
  gradeFor(fx.grade, light === "dusk" ? "golden" : light === "mist" ? "morning" : "day");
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
        {/* Shot 22 (last shot): the logo + the comment question over the temple. */}
        {s.id === 22 && (
          <div style={{ marginTop: 28 }}>
            {COMMENT_Q.map((ln, i) => (
              <div key={i} style={{
                color: "#FFFFFF",
                fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 34, lineHeight: 1.35,
                textShadow: "3px 3px 0 #0B0B0B",
              }}>
                {ln}
              </div>
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Candi Sukuh text system (Karansebes spec, same as Konda v2 karaoke).
 * - Top label: "LAWU • 1437", 44px Poppins ExtraBold, white on a
 *   transparent black pill, top centre. WOWO RULE 2026-12-03 22:21 (corrected from
 *   3 s): the label shows ONLY in the first 4-5 s (long text = 5 s, short = 4 s),
 *   then never again in the whole video. This label is short text (11 chars), so
 *   LABEL_FRAMES = 120 (4 s). Applies to all 10 history videos.
 * - No big keyword overlays anywhere: the keyword slot is the karaoke subtitle position
 *   (words appear as spoken, burned in as ASS in post), so no keyword is rendered here.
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
        LAWU • 1437
      </div>
    </AbsoluteFill>
  );
};

export const CandiSukuhShort: React.FC = () => {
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
    <AbsoluteFill style={{ background: "#2E3A34" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      <ShotText />
      <Overlays />
    </AbsoluteFill>
  );
};
