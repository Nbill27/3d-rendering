// "Kebakaran Hutan di Konda, Konawe Selatan, Sulawesi Tenggara": ~135 s vertical short
// in the flat-characters-in-a-3D-toon-world style (same engine as the Papua video).
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain:
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus
// with their source; the grade is display-referred, so it comes after tone mapping.
// Framing changes ONLY via hard cut (no crossfades); on-screen text (closing card only) is an
// HTML overlay, not part of the 3D world. No invented figures for Konda (FACTS.md): no figures label.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, SHOTS, shotAt, dofAt } from "./story";

export const KONDA_FRAMES = TOTAL;
/** id of the last shot: the black closing card (whatever its number is in this story) */
const LAST_SHOT_ID = () => SHOTS[SHOTS.length - 1].id;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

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
  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.grain.seed = f;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

/** on-screen text (the closing card only, per the bible — Konda has no verified figures,
 * so there is no figures label). Kinetic-word style, NO background box: Anton, white fill,
 * thick black stroke + hard black drop shadow, so it reads over bright savanna and pale sky
 * alike. No em dash anywhere (user rule). */
const ShotText: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f);
  if (!s.text) return null;
  // Closing card (last shot): full black screen, only the hashtag, centred.
  // Batch 7 fix: the fixed 150px size overflowed the frame for the 16-char hashtag
  // (measured ~1160px wide on the f4067 still, "#" cut at the left, "N" cut at the right),
  // so the size now fits the text: ~0.47em per Anton char + 2px letter spacing, max 150px,
  // target width ~940px. A shorter hashtag (wowo's choice later) goes back up to 150px.
  if (s.id === LAST_SHOT_ID()) {
    const fade = interpolate(f - s.a, [0, 12], [0, 1], { extrapolateRight: "clamp" });
    const cardSize = Math.min(150, Math.floor(940 / (s.text.length * 0.47)));
    return (
      <AbsoluteFill style={{ background: "#000000", justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
        <div style={{
          color: "#FFFFFF",
          fontFamily: '"Anton", "Archivo Black", "Arial Black", sans-serif',
          fontWeight: 400, fontSize: cardSize, lineHeight: 1, letterSpacing: 2,
          opacity: fade,
        }}>
          {s.text}
        </div>
      </AbsoluteFill>
    );
  }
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

/** Karansebes text system (user spec 2026-12-01, from the "Karansebes" reference).
 * - Top label: "KONDA • SULAWESI TENGGARA • 2026", 44px Poppins ExtraBold, white on a
 *   transparent black pill, top centre, every shot except the black closing card (last shot).
 * - Big keyword per beat: ALL CAPS, Poppins ExtraBold, 88-130px by length,
 *   white with black outline + hard shadow, horizontally centred. kwY is the
 *   vertical anchor (fraction of frame height); moved off faces / main action
 *   per shot in story.ts. Quick fade-in over the first 10 frames of the shot.
 * No em dash anywhere. */
const KW_SIZE = (kw: string) => {
  const n = kw.length;
  if (n <= 5) return 130;
  if (n <= 7) return 118;
  if (n <= 8) return 106;
  return 96;
};
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const s = shotAt(f);
  if (s.id === LAST_SHOT_ID()) return null; // black closing card has only #SELAMATKANHUTAN
  const fade = interpolate(f - s.a, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const kw = s.keyword;
  const kwSize = kw ? KW_SIZE(kw) : 0;
  const kwY = s.kwY ?? 0.4;
  return (
    <>
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 36, pointerEvents: "none" }}>
        <div style={{
          color: "#FFFFFF", background: "rgba(0,0,0,0.45)", borderRadius: 8, padding: "10px 22px",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 44, lineHeight: 1.1, letterSpacing: 2,
        }}>
          KONDA • SULAWESI TENGGARA • 2026
        </div>
      </AbsoluteFill>
      {kw ? (
        <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: Math.round(1920 * kwY), pointerEvents: "none" }}>
          <div style={{
            color: "#FFFFFF",
            fontFamily: '"Poppins", sans-serif', fontWeight: 800,
            fontSize: kwSize, lineHeight: 1, letterSpacing: 2,
            WebkitTextStroke: `${Math.max(3, Math.round(kwSize * 0.05))}px #0B0B0B`,
            paintOrder: "stroke fill",
            textShadow: `${Math.max(4, Math.round(kwSize * 0.07))}px ${Math.max(4, Math.round(kwSize * 0.07))}px 0 #0B0B0B`,
            opacity: fade, textAlign: "center", maxWidth: 1020, padding: "0 16px",
          }}>
            {kw}
          </div>
        </AbsoluteFill>
      ) : null}
    </>
  );
};

export const KondaShort: React.FC = () => {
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
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      <ShotText />
      <Overlays />
    </AbsoluteFill>
  );
};
