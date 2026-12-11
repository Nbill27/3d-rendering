// Komposisi "Ujangkeju tukang pinjol".
// Timing TERKUNCI dari Whisper VO asli (timing.ts, build_timing.py).
// Kata subtitle = naskah terkunci, timing kata = hasil ukur.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { buildWorld } from "./world";
import { SHOTS } from "./shots";
import { LOCKED_SHOTS, WORDS } from "./timing";

const FONT = "Poppins, 'DejaVu Sans', sans-serif";

function CameraRig({ pos, look }: { pos: [number, number, number]; look: [number, number, number] }) {
  const camera = useThree((s) => s.camera);
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  return null;
}

const outline = (px: number) => ({
  WebkitTextStroke: `${px}px #14161C`,
  paintOrder: "stroke fill" as const,
  textShadow: "0 6px 0 rgba(20,22,28,0.9), 0 10px 22px rgba(0,0,0,0.45)",
});

export const PinjolShort: React.FC = () => {
  const frame = useCurrentFrame();
  const locked = LOCKED_SHOTS.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame,
  ) ?? LOCKED_SHOTS[LOCKED_SHOTS.length - 1];
  const shot = SHOTS.find((s) => s.id === locked.base) ?? SHOTS[SHOTS.length - 1];
  const span = Math.max(1, locked.endFrame - locked.startFrame);
  const t = (frame - locked.startFrame) / span;
  const world = useMemo(() => {
    const w = buildWorld(shot, t, frame);
    if (locked.variant === "B") {
      // Sub-shot B: kamera lebih dekat ke titik lihat, framing berubah
      // hanya lewat hard cut dari sub-shot A.
      w.camPos = w.camPos.map((v, i) => v + (w.look[i] - v) * 0.22) as [number, number, number];
    }
    return w;
  }, [shot, t, frame, locked.variant]);
  const word = WORDS.find(
    (w) => frame >= w.startFrame && frame <= w.endFrame,
  );
  const isEndCard = shot.id === "P35";
  const showPlaceLabel = shot.id === "P01" && frame < 135; // 4.5 detik pertama
  const endFade = isEndCard ? Math.min(1, (frame - locked.startFrame) / 45) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1B2436" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ fov: 42, near: 0.1, far: 200, position: world.camPos }}
        shadows
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
        }}
      >
        <CameraRig pos={world.camPos} look={world.look} />
        <primitive object={world.root} />
      </ThreeCanvas>

      {showPlaceLabel && (
        <div style={{
          position: "absolute", top: 150, width: "100%", textAlign: "center",
          fontFamily: FONT, fontWeight: 800, fontSize: 54, color: "#FFFFFF",
          letterSpacing: 3, ...outline(10),
        }}>
          KAMPUNG, JAWA BARAT
        </div>
      )}

      {/* Subtitle Full Ricks: satu kata, sekitar 72 persen dari atas,
          Poppins ExtraBold 96px, putih outline hitam tebal, tanpa pill. */}
      {!isEndCard && word && (
        <div style={{
          position: "absolute", top: "72%", width: "100%", textAlign: "center",
          fontFamily: FONT, fontWeight: 800, fontSize: 96, color: "#FFFFFF",
          lineHeight: 1.05, padding: "0 40px", boxSizing: "border-box",
          ...outline(14),
        }}>
          {word.word}
        </div>
      )}

      {isEndCard && (
        <div style={{
          position: "absolute", inset: 0, opacity: endFade,
          display: "flex", flexDirection: "column", alignItems: "center",
          paddingTop: 300, textAlign: "center", fontFamily: FONT,
        }}>
          <div style={{ fontWeight: 800, fontSize: 84, color: "#FFFFFF", lineHeight: 1.12, padding: "0 70px", ...outline(13) }}>
            Gajinya Belum Turun, Tagihannya Sudah Antre?
          </div>
          <div style={{ marginTop: 54, fontWeight: 800, fontSize: 46, color: "#FFE9B0", lineHeight: 1.25, padding: "0 90px", ...outline(9) }}>
            Di lingkungan kalian ada juga yang kelakuannya kayak Ujangkeju? Tulis di komentar.
          </div>
          <div style={{ marginTop: 70, fontWeight: 800, fontSize: 58, color: "#FFFFFF", letterSpacing: 4, ...outline(10) }}>
            INFOIN AJA
          </div>
        </div>
      )}

</AbsoluteFill>
  );
};
