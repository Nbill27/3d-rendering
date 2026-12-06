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
import { AbsoluteFill, Img, continueRender, delayRender, getInputProps, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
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
  const light = SHOTS[id - 1].light;
  gradeFor(fx.grade, light === "dusk" ? "golden" : light === "mist" ? "morning" : "day");
  fx.grain.seed = f;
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

/** FIX v3 (wowo 2026-12-06 19:58, "iyaaa gtu"): shot 22 is no longer the
 *  pyramid-in-mist loop-back. The last ~7 s is a framed showcase of 3 REAL
 *  photos on a near-black card, exactly as the approved mockup
 *  (photos-real/MOCKUP_endframe_3foto.jpg): title + subtitle, the pyramid
 *  photo big on top, the relief + the kala head small below, each in a white
 *  frame with a soft shadow and a small grey caption; the photos pop in one
 *  by one (pyramid, relief, kala), then the closing question appears below.
 *  Photos are Wikimedia Commons, CC-licensed (credits go in the video
 *  description, see FINAL_VERIFY_REPORT_V3.md): pyramid 2007 by Anton
 *  Leddin (CC BY-SA 3.0), relief 2016 by Crisco 1492 (CC BY-SA 4.0), kala
 *  head by Michael Gunther (CC BY-SA 4.0). The 3D world is NOT rendered
 *  under this shot. Photos are downloaded at render time by the workflow
 *  (curl from upload.wikimedia.org into public/photos/) because the push
 *  path is text-only; they are referenced here via staticFile.
 *  Layout is the mockup exactly (1080x1920 px). Known overlap: the karaoke
 *  words (ASS Alignment 8, MarginV 346) sit over the top strip of the big
 *  photo while spoken 65.98-71.10 s; white with black outline, readable,
 *  the pyramid body stays clear. No em dash anywhere. */
const END_START = 1969;
const PHOTO_POP = { pyramid: 1985, relief: 2010, kala: 2035 };
const QUESTION_IN = 2060;

const EndFrame: React.FC = () => {
  const f = useCurrentFrame();
  const titleO = interpolate(f - END_START, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = (start: number) => {
    const lf = Math.max(0, f - start);
    const s = spring({ frame: lf, fps: 30, config: { damping: 14, stiffness: 180 } });
    const o = interpolate(lf, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { transform: `scale(${0.85 + 0.15 * s})`, opacity: o };
  };
  const popP = pop(PHOTO_POP.pyramid);
  const popR = pop(PHOTO_POP.relief);
  const popK = pop(PHOTO_POP.kala);
  const qO = interpolate(f - QUESTION_IN, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const qY = interpolate(f - QUESTION_IN, [0, 12], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const frameStyle: React.CSSProperties = { background: "#F5F2EB", boxShadow: "12px 12px 0 rgba(0,0,0,0.55)", padding: 14, boxSizing: "border-box" };
  const capStyle: React.CSSProperties = { color: "#C8C8C8", fontFamily: '"Poppins", sans-serif', fontWeight: 400, fontSize: 30, textAlign: "center" };
  const qLine: React.CSSProperties = { color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 52, lineHeight: "68px", textShadow: "3px 3px 0 #0B0B0B" };
  return (
    <AbsoluteFill style={{ background: "#12100E", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 110, width: 1080, textAlign: "center", whiteSpace: "nowrap", opacity: titleO, color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 58, letterSpacing: 2, lineHeight: 1.1 }}>
        FOTO ASLI CANDI SUKUH
      </div>
      <div style={{ position: "absolute", left: 0, top: 190, width: 1080, textAlign: "center", opacity: titleO, color: "#AAAAAA", fontFamily: '"Poppins", sans-serif', fontWeight: 400, fontSize: 34, lineHeight: 1.1 }}>
        Lawu, Karanganyar - Jawa Tengah
      </div>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, height: 640, ...frameStyle, ...popP }}>
        <Img src={staticFile("photos/pyramid-2007.jpg")} style={{ width: 932, height: 612, objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 912, width: 1080, ...capStyle, opacity: popP.opacity }}>
        Piramida Candi Sukuh
      </div>
      <div style={{ position: "absolute", left: 60, top: 990, width: 460, height: 340, ...frameStyle, ...popR }}>
        <Img src={staticFile("photos/relief-2016.jpg")} style={{ width: 432, height: 312, objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 1342, width: 580, ...capStyle, opacity: popR.opacity }}>
        Relief
      </div>
      <div style={{ position: "absolute", left: 560, top: 990, width: 460, height: 340, ...frameStyle, ...popK }}>
        <Img src={staticFile("photos/kala-head.jpg")} style={{ width: 432, height: 312, objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 500, top: 1342, width: 580, ...capStyle, opacity: popK.opacity }}>
        Kala
      </div>
      <div style={{ position: "absolute", left: 0, top: 1420, width: 1080, textAlign: "center", opacity: qO, transform: `translateY(${qY}px)` }}>
        <div style={qLine}>Menurutmu, ini protes</div>
        <div style={qLine}>dalam bentuk batu, atau</div>
        <div style={qLine}>candi yang gagal megah?</div>
        <div style={{ ...qLine, color: "#FFD60A", marginTop: 32 }}>Tulis di komentar.</div>
      </div>
    </AbsoluteFill>
  );
};

export const CandiSukuhShort: React.FC = () => {
  // FIX v3: shot 22 is the 2D photo end frame, not the 3D world. The canvas
  // is skipped for those frames so the Actions render of the S22 range is
  // pure DOM (fast, no WebGL); S1-S21 render exactly as in v2.
  const f = useCurrentFrame();
  const isEnd = shotAt(f).id === 22;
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
      {!isEnd && (
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      )}
      {isEnd ? <EndFrame /> : <ShotText />}
      <Overlays />
    </AbsoluteFill>
  );
};
