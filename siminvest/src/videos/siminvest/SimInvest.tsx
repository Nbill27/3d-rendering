// SimInvestShort: podcast clip "Upgrade Fisik", Refined Ambition motion graphics.
// 1080x1920, 30fps, 641 frames (21.37s). Speaker footage (user-provided) is the
// base layer; kinetic typography overlays it in face-safe zones.
// Zero em dash (U+2014) and zero en dash (U+2013) anywhere in this file.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CompareBars, DownArrow, DumbbellIcon, HeartbeatPulse, Line, PulseLine, UpgradeBar } from "./components";
import {
  BOTTOM_ZONE_Y,
  DURATION_FRAMES,
  GOLD,
  WHITE,
} from "./timing";

// Beat 1a: 0.00-3.68s (f0-110). Hook, keyword KALAH.
const Beat1a: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Dan", start: 0 },
        { text: "itu", start: 17 },
        { text: "yang", start: 23 },
        { text: "aku", start: 27 },
      ]}
      base={base}
      size={52}
      color={WHITE}
      y={272}
      rotate={-2}
    />
    <Line
      words={[
        { text: "selalu", start: 34 },
        { text: "bilang,", start: 40 },
      ]}
      base={base}
      size={52}
      color={WHITE}
      y={340}
      rotate={1}
    />
    <Line
      words={[
        { text: "kamu", start: 54 },
        { text: "kalau", start: 61 },
        { text: "misalnya", start: 73 },
        { text: "udah", start: 83 },
      ]}
      base={base}
      size={52}
      color={WHITE}
      y={408}
      rotate={-1}
    />
    <Line
      words={[{ text: "KALAH", start: 87 }]}
      base={base}
      size={220}
      color={GOLD}
      y={BOTTOM_ZONE_Y}
      align="center"
      rotate={2}
    />
    <Line
      words={[{ text: "semuanya,", start: 96 }]}
      base={base}
      size={64}
      color={WHITE}
      y={1440}
      align="center"
    />
  </>
);

// Beat 1b: 3.68-5.94s (f110-178). Keyword FISIK (240px), UPGRADE second emphasis.
const Beat1b: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "yang", start: 117 },
        { text: "bisa", start: 128 },
        { text: "kamu", start: 134 },
      ]}
      base={base}
      size={56}
      color={WHITE}
      y={272}
      rotate={-2}
    />
    <Line
      words={[{ text: "UPGRADE", start: 141 }]}
      base={base}
      size={160}
      color={GOLD}
      y={340}
      align="center"
      rotate={1}
    />
    <UpgradeBar fillStart={117} fillEnd={141} base={base} x={240} y={522} width={600} height={14} />
    <Line
      words={[{ text: "cuma", start: 150 }]}
      base={base}
      size={56}
      color={WHITE}
      y={BOTTOM_ZONE_Y}
      align="center"
    />
    <Line
      words={[{ text: "FISIK", start: 157 }]}
      base={base}
      size={240}
      color={GOLD}
      y={1270}
      align="center"
      rotate={-2}
    />
  </>
);

// Beat 2: 6.30-8.96s (f189-269). Repetition FISIK / FIT.
const Beat2: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Beneran", start: 189 },
        { text: "literally", start: 208 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={300}
      rotate={-1}
    />
    <HeartbeatPulse starts={[220, 237, 247, 262]} base={base} y={460} />
    <Line
      words={[{ text: "FISIK", start: 220, repop: 247 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1180}
      align="center"
      rotate={2}
    />
    <Line
      words={[{ text: "fit.", start: 262 }]}
      base={base}
      size={72}
      color={WHITE}
      y={1478}
      align="center"
    />
  </>
);

// Beat 3a: 9.66-10.98s (f290-329). Contrast setup, KAYA.
const Beat3a: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Mungkin", start: 290 },
        { text: "dia", start: 305 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={300}
      rotate={-1}
    />
    <Line
      words={[{ text: "KAYA", start: 313 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1190}
      align="center"
      rotate={2}
    />
  </>
);

// Beat 3b: 10.98-12.46s (f329-374). Full-frame graphic cutaway, LONGEVITY.
const Beat3b: React.FC<{ base: number }> = ({ base }) => {
  const vLines = Array.from({ length: 13 }, (_, i) => i * 90);
  const hLines = Array.from({ length: 22 }, (_, i) => i * 90);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(180deg, #0D0D1F 0%, #131330 55%, #0A0A18 100%)",
      }}
    >
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {vLines.map((x) => (
          <line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        ))}
        {hLines.map((y) => (
          <line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 780,
          width: 900,
          height: 520,
          background:
            "radial-gradient(ellipse at center, rgba(245,197,24,0.14) 0%, rgba(245,197,24,0) 70%)",
        }}
      />
      <Line
        words={[{ text: "tapi", start: 329 }]}
        base={base}
        size={64}
        color={WHITE}
        y={700}
        align="center"
      />
      <DownArrow start={338} base={base} x={480} y={820} size={120} />
      <Line
        words={[{ text: "LONGEVITY", start: 338 }]}
        base={base}
        size={160}
        color={GOLD}
        y={940}
        align="center"
      />
      <Line
        words={[{ text: "di bawahmu.", start: 359 }]}
        base={base}
        size={64}
        color={WHITE}
        y={1150}
        align="center"
      />
      <CompareBars base={base} kayaStart={338} longevityStart={359} baselineY={1600} />
    </div>
  );
};

// Beat 4: 13.34-15.08s (f400-452). Black punchline card, KUAT-KUATAN.
// Text is dead still after the pop: no drift, no pulse, no background motion.
const Beat4: React.FC<{ base: number }> = ({ base }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000" }}>
    <Line
      words={[
        { text: "Dan", start: 400 },
        { text: "ini", start: 409 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={700}
      align="center"
    />
    <Line
      words={[{ text: "KUAT-KUATAN", start: 413 }]}
      base={base}
      size={112}
      color={GOLD}
      y={860}
      align="center"
    />
    <Line
      words={[{ text: "aja.", start: 428 }]}
      base={base}
      size={64}
      color={WHITE}
      y={1040}
      align="center"
    />
  </div>
);

// Beat 5: 15.08-17.46s (f452-524). Advice, OLAHRAGA + dumbbell icon + pulse line.
const Beat5: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Jadi", start: 452 },
        { text: "saranku", start: 458 },
        { text: "ya", start: 473 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={272}
      rotate={-1}
    />
    <Line
      words={[
        { text: "kamu", start: 476 },
        { text: "kalau", start: 484 },
        { text: "gabut", start: 490 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={340}
      rotate={1}
    />
    <DumbbellIcon start={502} base={base} x={880} y={272} size={130} />
    <PulseLine start={502} base={base} y={1180} />
    <Line
      words={[{ text: "OLAHRAGA", start: 502 }]}
      base={base}
      size={156}
      color={GOLD}
      y={1210}
      align="center"
      rotate={-2}
    />
    <Line
      words={[{ text: "saja.", start: 517 }]}
      base={base}
      size={64}
      color={WHITE}
      y={1420}
      align="center"
    />
  </>
);

// Beat 6: 18.46-19.74s (f554-592). Closing, KERJA.
const Beat6: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Sampai", start: 554 },
        { text: "kamu", start: 569 },
        { text: "dapet", start: 575 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={300}
      rotate={-1}
    />
    <Line
      words={[{ text: "KERJA", start: 580 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1190}
      align="center"
      rotate={2}
    />
  </>
);

// Outro: 19.74-21.37s (f592-641). Wide shot continues; calm loop-back line.
// Calm entrance: fade/slide over 20 frames, NOT a pop.
// Text sits at y1400-1501: below the face in the close-up (face ends ~y1085,
// mouth ~y1012) and below both faces in the wide shot (faces end ~y979).
// Background there is the black sweater in close-up and cabinet/floor in
// wide shot, so white 96px text stays readable in both framings.
// Previous position (top 900) put the text over the mouth/chin in close-up.
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const translateY = interpolate(frame, [0, 20], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 1400,
        width: 952,
        textAlign: "center",
        fontFamily: "Poppins, sans-serif",
        fontWeight: 800,
        fontSize: 96,
        lineHeight: 1.05,
        color: WHITE,
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      UPGRADE FISIK.
    </div>
  );
};

export const SimInvest: React.FC = () => {
  const frame = useCurrentFrame();
  // Continuous slow push-in on the footage: 1.00 to 1.07 over the clip.
  // One continuous move (no per-beat reset) so the continuous footage never jumps.
  // Outro exception (f592-641): ease the scale back to 1.0 over the first 20
  // outro frames (same window as the outro text fade) and hold 1.0 after, so
  // the wide shot is never cropped. A hard set to 1.0 at f592 would be a
  // visible 6.5 percent zoom-out jump on the same close-up shot (scale at
  // f592 is 1.0646); the 20-frame ease avoids that. Wide-shot frames
  // (f616-641) sit at exactly 1.0.
  const OUTRO_START = 592;
  const pushAtOutroStart = 1 + (0.07 * OUTRO_START) / DURATION_FRAMES;
  const push =
    frame < OUTRO_START
      ? interpolate(frame, [0, DURATION_FRAMES], [1, 1.07], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [OUTRO_START, OUTRO_START + 20], [pushAtOutroStart, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${push})`,
          transformOrigin: "50% 40%",
        }}
      >
        <OffthreadVideo
          src={staticFile("video/source.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <Audio src={staticFile("audio/source.mp3")} />
      <Sequence from={0} durationInFrames={110}>
        <Beat1a base={0} />
      </Sequence>
      <Sequence from={110} durationInFrames={68}>
        <Beat1b base={110} />
      </Sequence>
      <Sequence from={189} durationInFrames={80}>
        <Beat2 base={189} />
      </Sequence>
      <Sequence from={290} durationInFrames={39}>
        <Beat3a base={290} />
      </Sequence>
      <Sequence from={329} durationInFrames={45}>
        <Beat3b base={329} />
      </Sequence>
      <Sequence from={400} durationInFrames={52}>
        <Beat4 base={400} />
      </Sequence>
      <Sequence from={452} durationInFrames={72}>
        <Beat5 base={452} />
      </Sequence>
      <Sequence from={554} durationInFrames={38}>
        <Beat6 base={554} />
      </Sequence>
      <Sequence from={592} durationInFrames={49}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
