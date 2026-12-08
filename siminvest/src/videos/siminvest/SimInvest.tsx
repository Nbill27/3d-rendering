// SimInvestShort: podcast clip "Upgrade Fisik", talking-head motion graphics
// (skill talking-head-b-roll, applied in Remotion). 1080x1920, 30fps, 641
// frames (21.37s). Speaker footage (user-provided) is the base layer; the
// speaker stays the star and only keyword overlays (B) or full-frame covers
// (C) appear where they explain the spoken idea. No word-by-word captions.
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
import { CompareBars, DownArrow, DumbbellIcon, Line, PulseLine, snapZoomAt, zoomThroughAt } from "./components";
import {
  BOTTOM_ZONE_Y,
  DURATION_FRAMES,
  GOLD,
  WHITE,
} from "./timing";

// Beat 1a: 0.00-3.68s (f0-110). Hook. A: speaker alone f0-87 (viewer meets
// the person), then B: keyword KALAH synced to the spoken word "kalah".
const Beat1a: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[{ text: "KALAH", start: 87 }]}
      base={base}
      size={220}
      color={GOLD}
      y={BOTTOM_ZONE_Y}
      align="center"
      rotate={2}
    />
  </>
);

// Beat 1b: 3.68-5.94s (f110-178). B: two keywords, one phrase "upgrade fisik".
// UpgradeBar deleted in v4 (thin gold line over the busy background screen).
const Beat1b: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[{ text: "UPGRADE", start: 141 }]}
      base={base}
      size={160}
      color={GOLD}
      y={340}
      align="center"
      rotate={1}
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

// Beat 2: 6.30-8.96s (f189-269). B: repetition FISIK as emphasis, speaker
// stays visible. HeartbeatPulse deleted in v4 (thin ECG line crossing the
// busy @sim_invest background text). Audio carries "fit".
const Beat2: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[{ text: "FISIK", start: 220, repop: 247 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1180}
      align="center"
      rotate={2}
    />
  </>
);

// Beat 3a: 9.66-10.98s (f290-329). B: contrast setup, one keyword KAYA.
const Beat3a: React.FC<{ base: number }> = ({ base }) => (
  <>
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

// Beat 3b: 10.98-12.46s (f329-374). Split adapted from video-effects-skill
// Split.tsx (21): the frame splits, a chart panel slides into the top half
// while the shot drops with it on the same iOS-sheet curve, so the
// speaker's head lands in the bottom half. The panel is DARK (same
// gradient/grid/glow as the v4 cutaway), not cream paper; bars carry no
// values (invented numbers) and there is no average line (no average exists
// in the narration). Panel height 820; the footage drop (465px, computed in
// SimInvest from the same formula) puts the face 200px below the seam.
// Panel slides in f329-343 and out f368-374 (bars finish growing f367).
const Beat3b: React.FC<{ base: number }> = ({ base }) => {
  const frame = useCurrentFrame();
  const splitCurve = Easing.bezier(0.32, 0.72, 0, 1);
  // Entry shares the iOS-sheet curve with the footage drop (fast start,
  // soft landing). Exit uses easeInCubic instead: the sheet curve reversed
  // would leave the panel 88 percent gone only 2 frames into the exit
  // (still f370 scored 6.5, bars off screen), while easeInCubic holds the
  // panel at 96 percent at f370 and 70 percent at f372, so the completed
  // bar comparison gets a real hold before the quick slide-out.
  let s = 0;
  if (frame < 14) {
    s = splitCurve(frame / 14);
  } else if (frame < 39) {
    s = 1;
  } else {
    s = 1 - Math.pow((frame - 39) / 6, 3);
  }
  const vLines = Array.from({ length: 13 }, (_, i) => i * 90);
  const hLines = Array.from({ length: 10 }, (_, i) => i * 90);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 820,
        transform: `translateY(${-820 * (1 - s)}px)`,
        background: "linear-gradient(180deg, #0D0D1F 0%, #131330 55%, #0A0A18 100%)",
        overflow: "hidden",
        boxShadow: "0 18px 40px -12px rgba(0,0,0,0.45)",
        borderBottom: "2px solid rgba(245,197,24,0.5)",
      }}
    >
      <svg width={1080} height={820} style={{ position: "absolute", inset: 0 }}>
        {vLines.map((x) => (
          <line key={`v${x}`} x1={x} y1={0} x2={x} y2={820} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        ))}
        {hLines.map((y) => (
          <line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 100,
          width: 900,
          height: 400,
          background:
            "radial-gradient(ellipse at center, rgba(245,197,24,0.14) 0%, rgba(245,197,24,0) 70%)",
        }}
      />
      <Line
        words={[{ text: "tapi", start: 329 }]}
        base={base}
        size={64}
        color={WHITE}
        y={80}
        align="center"
      />
      <DownArrow start={338} base={base} x={495} y={160} size={90} />
      <Line
        words={[{ text: "LONGEVITY", start: 338 }]}
        base={base}
        size={130}
        color={GOLD}
        y={230}
        align="center"
      />
      <Line
        words={[{ text: "di bawahmu.", start: 359 }]}
        base={base}
        size={56}
        color={WHITE}
        y={390}
        align="center"
      />
      <CompareBars base={base} kayaStart={338} longevityStart={359} baselineY={700} kayaH={180} longH={108} labelSize={32} />
    </div>
  );
};

// Beat 4: 13.34-15.08s (f400-452). C: black punchline card, KUAT-KUATAN only.
// The card enters at f407 (6-frame lead, the structure context) and the
// punchline pops at f413, gated on the spoken word "kuat-kuatan" (wait for
// the reveal). "Dan ini" and "aja." connectors deleted in v4; the speaker
// stays visible f400-407 while "Dan ini" is spoken.
// Text is dead still after the pop: no drift, no pulse, no background motion.
const Beat4: React.FC<{ base: number }> = ({ base }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000" }}>
    <Line
      words={[{ text: "KUAT-KUATAN", start: 413 }]}
      base={base}
      size={112}
      color={GOLD}
      y={860}
      align="center"
    />
  </div>
);

// Beat 5: 15.08-17.46s (f452-524). B: advice, one keyword OLAHRAGA +
// dumbbell icon + pulse line. The pulse line sits at y1180 over the dark
// sweater, NOT over the busy background screen, so it is not the v3 defect.
// Connectors deleted in v4.
const Beat5: React.FC<{ base: number }> = ({ base }) => (
  <>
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
  </>
);

// Beat 6: 18.46-19.74s (f554-592). B: closing line, one keyword KERJA.
const Beat6: React.FC<{ base: number }> = ({ base }) => (
  <>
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
  // v5 effects on the footage (all three adapted from video-effects-skill):
  // Snap Zoom (beat 2, transient punch-in at the second "fisik") and Zoom
  // Through Cut (zoom-blur ramp into the black card at f407). Both return
  // {scale, blur}; the blurs add up. The Split drop (beat 3b) uses the same
  // formula as Split.tsx: shift = min(SEAM, SEAM + HEADROOM - faceTop).
  // Panel height 820, headroom 200, face top in the composition at beat 3b
  // about y555 (push ~1.036 about y768), so the drop is 465px and the face
  // lands 200px below the seam. Entry f329-343 and exit f368-374 share the
  // iOS-sheet curve with the panel. translateY is divided by the total scale
  // because the scale multiplies the translation, so the effective drop is
  // exactly 465px.
  const snap = snapZoomAt(frame);
  const zt = zoomThroughAt(frame);
  const SPLIT_DROP = 465;
  const splitCurve = Easing.bezier(0.32, 0.72, 0, 1);
  let drop = 0;
  if (frame >= 329 && frame < 343) {
    drop = SPLIT_DROP * splitCurve((frame - 329) / 14);
  } else if (frame >= 343 && frame < 368) {
    drop = SPLIT_DROP;
  } else if (frame >= 368 && frame < 374) {
    drop = SPLIT_DROP * (1 - Math.pow((frame - 368) / 6, 3));
  }
  const totalScale = push * snap.scale * zt.scale;
  const totalBlur = snap.blur + zt.blur;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${totalScale}) translateY(${drop / totalScale}px)`,
          transformOrigin: "50% 40%",
          filter: totalBlur > 0.3 ? `blur(${totalBlur.toFixed(2)}px)` : undefined,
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
      <Sequence from={407} durationInFrames={45}>
        <Beat4 base={407} />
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
