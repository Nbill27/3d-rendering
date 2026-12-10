// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA)
// 147.48 s vertical short, 4424 f @ 30 fps, 1080x1920. REBUILT-OLD
// 2026-12-09 (wowo 22:02 WIB): visuals = OLD cartoon-3D style,
// whole look (world, characters, camera, movement per the old
// production law); subtitles stay Full Ricks. One three.js world
// (world.tsx, Majapahit structure) posed per frame from the story
// timeline. All 51 shots are built (BLOK AKHIR 2026-12-10: N36
// kitchen + N51 end card); no shot is a placeholder anymore. Camera GLIDES (Majapahit grammar: smootherstep glides,
// holds creep push-in); framing changes ONLY via hard cut.
// Post chain (Majapahit.tsx):
//   InkPass (world ink lines, own pass) -> lens blur pre + main
//   (thin-lens DOF per shot from dofAt) -> [bloom (emissive only) +
//   NEUTRAL tone mapping + colour grade] (one merged EffectPass),
//   MSAA 4. Ink runs before the DOF so lines blur with what they
//   belong to; bloom after the DOF so glows defocus with their
//   source; the grade is display-referred, so it comes after tone
//   mapping. Grain stays OFF; no vignette.
// Subtitles FULL RICKS (wowo 2026-12-07 07:32, confirmed again
// 2026-12-09 22:02 WIB as the VOC combo: old visuals + Full Ricks
// subtitles): one narration word at a time, Poppins ExtraBold 96px,
// white with thick black outline, NO pill, centred at ~72% from the
// top. Word timing is words.ts (LOCKED from Whisper, script
// spelling, never Whisper mishearings). Place label "KAMPUNG, JAWA
// BARAT" first 4 s only (f0-119), then gone. No em dash.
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

export const OMONGANNYA_FRAMES = TOTAL;

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Debug render of the ink pass: 0 = normal, 1 = ink mask only, 2 = world normal buffer.
 *  Passed as an input prop (--props '{"inkDebug":2}') for diagnostic stills; default 0. */
const inkDebug = (): number => ((getInputProps() as { inkDebug?: number }).inkDebug ?? 0);

const makeBloom = () => {
  // Painted numbers from the Majapahit gold ref card
  // (cartoon_3d_short gold/ref_cards/ink-painted.json, the old style
  // that shipped): threshold 1.0, intensity 0.5, levels 6, radius
  // 0.6. Only true emissives (sun disc, lamp bulbs, glints) bloom;
  // the painted world never veils. Grain stays OFF; no vignette.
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
  target.set(...world.update(id, f, cam, scene));
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus()); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  // Grade key from the shot light. Judol lights are morning/day/dusk/
  // night; the engine has dawn/day/dusk/grey, and the warung night
  // shots use the dusk preset, so night maps to golden.
  const light = SHOTS.find((s) => s.id === id)?.light ?? "morning";
  const gradeKey = light === "morning" ? "morning" : light === "day" ? "day" : "golden";
  gradeFor(fx.grade, gradeKey);
  fx.grade.amount = GRADE_STRENGTH[gradeKey];
  void dbg;
  // FIX-BLANK (2026-12-09): the rebuild dropped the one line that
  // mounts the world into the R3F scene. Inner returned only the
  // post chain, so the renderer drew an empty scene: every still
  // was solid DOM background #0A0F1E with only the DOM subtitle
  // on top. The shipped Ujangkeju.tsx Inner returns
  // <><primitive object={world.root} />{post}</>; this restores
  // exactly that line. Nothing else changes.
  return (
    <>
      <primitive object={world.root} />
      {post}
    </>
  );
};

/** One narration word at a time, Full Ricks. Word lookup is half-open
 *  [start, end): at a Whisper inter-word gap (e.g. N13 f1179, 39.30 s,
 *  between "gajian," ending 39.30 and "langsung" starting 39.36) no
 *  word shows. That is a Whisper gap, not a layering bug (Ujangkeju
 *  1e precedent). */
const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  const size = Math.min(96, Math.floor(500 / (Math.max(word.length, 1) * 0.6)));
  const stroke = Math.max(4, Math.round(size * 0.055));
  const drop = Math.max(5, Math.round(size * 0.075));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1340, pointerEvents: "none", zIndex: 10 }}>
      <div
        style={{
          color: "#FFFFFF",
          textAlign: "center",
          maxWidth: 1020,
          padding: "0 16px",
          whiteSpace: "nowrap",
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: 1,
          WebkitTextStroke: `${stroke}px #0B0B0B`,
          paintOrder: "stroke fill",
          textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

/** End card (N51, BLOK AKHIR 2026-12-10): frames 4304-4423
 *  (143.48-147.48 s), no VO, no subtitle word. The title question,
 *  the comment CTA and the INFOIN AJA mark fade in over the first
 *  1.5 s and hold over the wide dusk house (world.tsx teras set +
 *  end-card table + fireflies). Title sits in the top ~13-24% of
 *  the frame, CTA ~52-58%, mark ~89%, all inside the ~3% safe
 *  margin; the terrace table top lands ~66% down the frame, clear
 *  of every text block. Same Poppins ExtraBold + thick black
 *  outline discipline as the Full Ricks subtitles, no pill. */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 4304) return null;
  const op = Math.min(1, (f - 4304) / 45);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10, opacity: op }}>
      <div
        style={{
          position: "absolute",
          top: 240,
          left: 0,
          right: 0,
          textAlign: "center",
          padding: "0 40px",
          color: "#FFFFFF",
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.15,
          letterSpacing: 0.5,
          WebkitTextStroke: "2px #0B0B0B",
          paintOrder: "stroke fill",
          textShadow: "5px 5px 0 #0B0B0B",
        }}
      >
        Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?
      </div>
      <div
        style={{
          position: "absolute",
          top: 1000,
          left: 0,
          right: 0,
          textAlign: "center",
          padding: "0 60px",
          color: "#FFE8B0",
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 800,
          fontSize: 44,
          lineHeight: 1.3,
          WebkitTextStroke: "2px #0B0B0B",
          paintOrder: "stroke fill",
          textShadow: "4px 4px 0 #0B0B0B",
        }}
      >
        Omongannya miliaran, tapi hidupnya dikejar tagihan? Tulis di komentar.
      </div>
      <div
        style={{
          position: "absolute",
          top: 1700,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "#FFFFFF",
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 800,
          fontSize: 56,
          letterSpacing: 6,
          WebkitTextStroke: "2px #0B0B0B",
          paintOrder: "stroke fill",
          textShadow: "4px 4px 0 #0B0B0B",
        }}
      >
        INFOIN AJA
      </div>
    </AbsoluteFill>
  );
};

const PlaceLabel: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 119) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "#FFFFFF",
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 800,
          fontSize: 40,
          letterSpacing: 8,
          WebkitTextStroke: "3px #0B0B0B",
          paintOrder: "stroke fill",
          textShadow: "4px 4px 0 #0B0B0B",
        }}
      >
        KAMPUNG, JAWA BARAT
      </div>
    </AbsoluteFill>
  );
};

export const OmongannyaShort: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Loading Poppins subtitle font"));
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(fontHandle);
      }
    };
    Promise.all([document.fonts.load('800 100px "Poppins"')]).then(finish).catch(finish);
    return () => {
      done = true;
    };
  }, [fontHandle]);
  return (
    <AbsoluteFill style={{ background: "#0A0F1E" }}>
      <ThreeCanvas
        shadows
        width={1080}
        height={1920}
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}
      >
        <Inner />
      </ThreeCanvas>
      <WordSub />
      <PlaceLabel />
      <EndCard />
    </AbsoluteFill>
  );
};
