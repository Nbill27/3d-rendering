// "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA)
// 147.48 s vertical short, 4424 f @ 30 fps, 1080x1920. Test build: only
// N04, N06, N13, N30 are fully built in world.tsx. Camera mostly STATIC
// with a slow Ken Burns drift; framing changes ONLY via hard cut.
// Subtitles FULL RICKS (wowo 2026-12-07 07:32): one narration word at
// a time, Poppins ExtraBold 96px, white with thick black outline, NO
// pill, centred at ~72% from the top. Word timing is words.ts (LOCKED
// from Whisper, script spelling, never Whisper mishearings). Place
// label "KAMPUNG, JAWA BARAT" first 4 s only (f0-119), then gone.
// No em dash.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { World } from "./world";
import { shotAt } from "./story";
import { WORDS } from "./words";

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const shot = shotAt(f);
  const cam = camera as THREE.PerspectiveCamera;
  // Mostly static camera: tiny Ken Burns drift is inside World; the
  // camera itself stays put, hard cut only at shot boundaries.
  cam.position.set(0, 0.1, 14);
  cam.lookAt(0, 0, 0);
  return (
    <>
      <ambientLight intensity={1.0} />
      <directionalLight position={[4, 6, 8]} intensity={1.1} />
      <directionalLight position={[-4, 2, 6]} intensity={0.35} color="#8A6EC0" />
      <World shot={shot} f={f} />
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
        width={1080}
        height={1920}
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}
      >
        <Inner />
      </ThreeCanvas>
      <WordSub />
      <PlaceLabel />
    </AbsoluteFill>
  );
};
