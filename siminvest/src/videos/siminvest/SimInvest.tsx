// SimInvestShort v7: podcast clip "Upgrade Fisik", talking-head motion graphics
// following the 6 new references (study ~/workspace/REFERENSI_TALKING_HEAD_MOTION_6.md).
// 1080x1920, 30fps, 641 frames (21.37s). Speaker footage (user-provided) is
// the base layer; the speaker stays the star and only keyword overlays (B)
// or full-frame covers (C) appear where they explain the spoken idea.
// v7 changes vs v6: real film/series clips replace the code-drawn covers
// (user order 2026-12-08, after thumbs-down on v6 for having no film clips):
// Rocky steps (beat 1), Rocky push-ups (beat 5), Wolf of Wall Street yacht
// + 90-year-old pull-ups (beat 3b comparison cover), Pursuit of Happyness
// hired walk (beat 6). Clips are short trims (1.27-3.03s), muted, warm
// graded like v6. Kept from v6: serif hierarchy, hook frame 0, Snap Zoom
// beat 2, Zoom Through Cut, black card beat 4. Split panel and code figures
// are gone; dumbbell icon + pulse line are gone from beat 5 (the real
// training clip is the visual now). TEST-ONLY: podcast + film clips, never
// upload. Zero em dash (U+2014) and zero en dash (U+2013) anywhere in this file.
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
import { Line, snapZoomAt, zoomThroughAt } from "./components";
import {
  BOTTOM_ZONE_Y,
  DURATION_FRAMES,
  GOLD,
  WHITE,
} from "./timing";

// Beat 1a-hook: 0.00-2.90s (f0-87). Cold-open thesis hook (result-first,
// motion-video-director 3). Giant FISIK is fully visible at frame 0: its pop
// starts at f-8 so it completes before frame 0 (typography-motion 8: the
// first frame must already carry the biggest keyword). Connector stack pops
// word by word on the spoken frames in the top zone.
const Beat1aHook: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Dan", start: 0 },
        { text: "itu", start: 17 },
        { text: "yang", start: 23 },
        { text: "aku", start: 27 },
        { text: "selalu", start: 34 },
        { text: "bilang,", start: 40 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[
        { text: "kamu", start: 54 },
        { text: "kalau", start: 61 },
        { text: "misalnya", start: 73 },
        { text: "udah", start: 83 },
      ]}
      base={base}
      size={64}
      color={WHITE}
      y={375}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "FISIK", start: -8 }]}
      base={base}
      size={280}
      color={GOLD}
      y={BOTTOM_ZONE_Y}
      align="center"
      rotate={2}
      font="serifDisplay"
      glow
    />
  </>
);

// Beat 1a-k: 2.90-3.68s (f87-110). B: keyword KALAH synced to the spoken
// word "kalah", plus the small connector "semuanya,".
const Beat1aK: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[{ text: "semuanya,", start: 96 }]}
      base={base}
      size={64}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "KALAH", start: 87 }]}
      base={base}
      size={220}
      color={GOLD}
      y={1200}
      align="center"
      rotate={2}
      font="serifDisplay"
      glow
    />
  </>
);

// Beat 1b-i: 3.68-5.00s (f110-150). B: "yang bisa kamu upgrade".
// UPGRADE gets its own sub-beat (typography-motion 9.3: two keywords in one
// beat is forbidden, so UPGRADE and FISIK are split by a hard cut at f150).
const Beat1bi: React.FC<{ base: number }> = ({ base }) => (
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
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "UPGRADE", start: 141 }]}
      base={base}
      size={180}
      color={GOLD}
      y={1240}
      align="center"
      rotate={1}
      font="serifDisplay"
      glow
    />
  </>
);

// Beat 1b-ii: 5.00-5.94s (f150-178). B: "cuma fisik,". Hard cut at f150
// clears the UPGRADE stack; FISIK pops on its spoken frame.
const Beat1bii: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[{ text: "cuma", start: 150 }]}
      base={base}
      size={64}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "FISIK", start: 157 }]}
      base={base}
      size={240}
      color={GOLD}
      y={1210}
      align="center"
      rotate={-2}
      font="serifDisplay"
      glow
    />
  </>
);

// Beat 2: 6.30-8.96s (f189-269). B: repetition FISIK as emphasis, speaker
// stays visible. Word-per-word discipline (reference video 2): every spoken
// word appears, connectors small serif italic in the top zone, "fit," and
// "fit." on the second line. Snap Zoom kept from v5.
const Beat2: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Beneran", start: 189 },
        { text: "literally", start: 208 },
      ]}
      base={base}
      size={72}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[
        { text: "fit,", start: 237 },
        { text: "fit.", start: 262 },
      ]}
      base={base}
      size={72}
      color={WHITE}
      y={375}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "FISIK", start: 220, repop: 247 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1180}
      align="center"
      rotate={2}
      font="serifDisplay"
      glow
    />
  </>
);

// Beat 3a: 9.66-10.98s (f290-329). B: contrast setup, one keyword KAYA.
const Beat3a: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Mungkin", start: 290 },
        { text: "dia", start: 305 },
      ]}
      base={base}
      size={72}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "KAYA", start: 313 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1190}
      align="center"
      rotate={2}
      font="serifDisplay"
      glow
    />
  </>
);

// ClipLayer: a full-frame film clip cover (talking-head-b-roll treatment C).
// The clip file is already trimmed to exactly the beat length, so it plays
// from frame 0 of its Sequence. Muted, objectFit cover, warm grade like v6,
// plus a slow zoom so the background keeps moving. Hard cut in and out
// (the Sequence boundaries); no fade, like the references.
// The transform lives on the video element (not the wrapper) so a zoom
// below 1.0 shows black letterbox bars from the wrapper instead of the
// speaker footage underneath. Optional zoomFrom/zoomTo/shiftX/shiftY let
// one clip reframe without touching its file: beat 5 (Rocky push-ups)
// uses 0.96 to 0.99 with a -40px left shift because Rocky's head touches
// the top edge of the source frame and the 1.00 to 1.04 zoom cropped it.
const ClipLayer: React.FC<{
  src: string;
  dur: number;
  zoomFrom?: number;
  zoomTo?: number;
  shiftX?: number;
  shiftY?: number;
}> = ({ src, dur, zoomFrom = 1, zoomTo = 1.04, shiftX = 0, shiftY = 0 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, dur - 1], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        backgroundColor: "#000",
        filter: WARM_GRADE,
      }}
    >
      <OffthreadVideo
        src={staticFile(src)}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${shiftX}px, ${shiftY}px) scale(${scale})`,
        }}
      />
    </div>
  );
};

// Beat 3b: 10.98-12.46s (f329-374). Comparison cover with TWO real clips
// (talking-head-b-roll C: a comparison is shown, not said; study ref 1/3/4:
// one idea = one picture cover). The v5/v6 Split panel is gone: two clips
// need real reading room, and the bars + code figures were the thing the
// user called flat. Top slot: Wolf of Wall Street yacht party (KAYA).
// Middle dark band: "tapi" + LONGEVITY + "di bawahmu.". Bottom slot: a
// 90-year-old doing pull-ups (LONGEVITY). The speaker is hidden for 1.5s
// (a C cover) and returns at f374 before the black card. Labels pop with
// the spoken words they illustrate (KAYA at f338, LONGEVITY label at f359).
// No numbers anywhere; no average line (no average exists in the narration).
const CompareCover: React.FC<{ base: number }> = ({ base }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "linear-gradient(180deg, #0D0D1F 0%, #131330 55%, #0A0A18 100%)",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 720,
        overflow: "hidden",
        filter: WARM_GRADE,
      }}
    >
      <OffthreadVideo
        src={staticFile("clips/beat3b_kaya_yacht.mp4")}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
    <Line
      words={[{ text: "KAYA", start: 338 }]}
      base={base}
      size={48}
      color={GOLD}
      y={648}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "tapi", start: 329 }]}
      base={base}
      size={64}
      color={WHITE}
      y={790}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "LONGEVITY", start: 338 }]}
      base={base}
      size={130}
      color={GOLD}
      y={870}
      align="center"
      font="serifDisplay"
      glow
    />
    <Line
      words={[{ text: "di bawahmu.", start: 359 }]}
      base={base}
      size={56}
      color={WHITE}
      y={1030}
      align="center"
      font="serif"
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 1200,
        width: 1080,
        height: 720,
        overflow: "hidden",
        filter: WARM_GRADE,
      }}
    >
      <OffthreadVideo
        src={staticFile("clips/beat3b_longevity_pullups.mp4")}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
    <Line
      words={[{ text: "LONGEVITY", start: 359 }]}
      base={base}
      size={48}
      color={WHITE}
      y={1830}
      align="center"
      font="serif"
    />
  </div>
);

// Beat 4: 13.34-15.08s (f400-452). C: black punchline card, KUAT-KUATAN only.
// The card enters at f407 (6-frame lead, the structure context) and the
// punchline pops at f413, gated on the spoken word "kuat-kuatan" (wait for
// the reveal). "Dan ini" stays audio-only (the card enters at f407, after
// "Dan" at f400; v4 decision kept). v6: the card gets a static thin gold
// frame with corner ticks (code-drawn, no motion) so it reads as a designed
// cover, not an empty black screen, and the small connector "aja." joins
// the punchline (reference video 3 cover pattern: small word + giant word).
// Text is dead still after the pop: no drift, no pulse, no background motion.
const Beat4: React.FC<{ base: number }> = ({ base }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000" }}>
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 48,
        width: 984,
        height: 1824,
        border: "2px solid rgba(245,197,24,0.55)",
      }}
    />
    <div style={{ position: "absolute", left: 48, top: 48, width: 56, height: 56, borderTop: "4px solid #F5C518", borderLeft: "4px solid #F5C518" }} />
    <div style={{ position: "absolute", right: 48, top: 48, width: 56, height: 56, borderTop: "4px solid #F5C518", borderRight: "4px solid #F5C518" }} />
    <div style={{ position: "absolute", left: 48, bottom: 48, width: 56, height: 56, borderBottom: "4px solid #F5C518", borderLeft: "4px solid #F5C518" }} />
    <div style={{ position: "absolute", right: 48, bottom: 48, width: 56, height: 56, borderBottom: "4px solid #F5C518", borderRight: "4px solid #F5C518" }} />
    <Line
      words={[{ text: "KUAT-KUATAN", start: 413 }]}
      base={base}
      size={104}
      color={GOLD}
      y={860}
      align="center"
      font="serifDisplay"
      glow
    />
    <Line
      words={[{ text: "aja.", start: 428 }]}
      base={base}
      size={34}
      color={WHITE}
      y={1080}
      align="center"
      font="serif"
    />
  </div>
);

// Beat 5: 15.08-17.46s (f452-524). C cover clip: the advice "olahraga"
// is shown as real training (Rocky one-arm push-ups), not as an icon.
// v6 dumbbell icon + pulse line are removed in v7: over real footage they
// would be clutter, and the clip itself is the visual metaphor.
// Connectors + OLAHRAGA stay on top of the clip (same positions as v6).
const Beat5: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Jadi", start: 452 },
        { text: "saranku", start: 458 },
        { text: "ya", start: 473 },
      ]}
      base={base}
      size={52}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[
        { text: "kamu", start: 476 },
        { text: "kalau", start: 482 },
        { text: "gabut", start: 490 },
      ]}
      base={base}
      size={52}
      color={WHITE}
      y={375}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "OLAHRAGA", start: 502 }]}
      base={base}
      size={160}
      color={GOLD}
      y={1210}
      align="center"
      rotate={-2}
      font="serifDisplay"
      glow
    />
  </>
);

// Beat 6: 18.46-19.74s (f554-592). B: closing line, one keyword KERJA.
const Beat6: React.FC<{ base: number }> = ({ base }) => (
  <>
    <Line
      words={[
        { text: "Sampai", start: 554 },
        { text: "kamu", start: 569 },
        { text: "dapet", start: 575 },
      ]}
      base={base}
      size={72}
      color={WHITE}
      y={290}
      align="center"
      font="serif"
    />
    <Line
      words={[{ text: "KERJA", start: 580 }]}
      base={base}
      size={280}
      color={GOLD}
      y={1190}
      align="center"
      rotate={2}
      font="serifDisplay"
      glow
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

// Warm grade, After side of reference video 5 (@elan.workss): punch-in +
// warmer, higher-contrast grade + big kinetic type. Applied to the footage
// wrapper (one place, consistent on every shot, per motion-video-director 8).
// sepia 0.28 warms the image, saturate 1.25 and contrast 1.08 lift it;
// brightness 1.03 keeps skin from going dull. Verified on stills (if the
// face reads orange, lower sepia to 0.20 in the fix round).
const WARM_GRADE = "sepia(0.28) saturate(1.25) contrast(1.08) brightness(1.03)";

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
  // v5/v6 effects on the footage (both adapted from video-effects-skill):
  // Snap Zoom (beat 2, transient punch-in at the second "fisik") and Zoom
  // Through Cut (zoom-blur ramp into the black card at f407). Both return
  // {scale, blur}; the blurs add up. The v5/v6 Split drop is gone in v7
  // (beat 3b is a full-frame clip cover now, not a Split panel).
  const snap = snapZoomAt(frame);
  const zt = zoomThroughAt(frame);
  const totalScale = push * snap.scale * zt.scale;
  const totalBlur = snap.blur + zt.blur;
  const footageFilter = totalBlur > 0.3 ? `${WARM_GRADE} blur(${totalBlur.toFixed(2)}px)` : WARM_GRADE;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${totalScale})`,
          transformOrigin: "50% 40%",
          filter: footageFilter,
        }}
      >
        <OffthreadVideo
          src={staticFile("video/source.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <Audio src={staticFile("audio/source.mp3")} />
      <Sequence from={87} durationInFrames={91}>
        <ClipLayer src="clips/beat1_rocky_steps.mp4" dur={91} />
      </Sequence>
      <Sequence from={452} durationInFrames={72}>
        <ClipLayer
          src="clips/beat5_rocky_pushups.mp4"
          dur={72}
          zoomFrom={0.96}
          zoomTo={0.99}
          shiftX={-40}
        />
      </Sequence>
      <Sequence from={554} durationInFrames={38}>
        <ClipLayer src="clips/beat6_pursuit_hired.mp4" dur={38} />
      </Sequence>
      <Sequence from={0} durationInFrames={87}>
        <Beat1aHook base={0} />
      </Sequence>
      <Sequence from={87} durationInFrames={23}>
        <Beat1aK base={87} />
      </Sequence>
      <Sequence from={110} durationInFrames={40}>
        <Beat1bi base={110} />
      </Sequence>
      <Sequence from={150} durationInFrames={28}>
        <Beat1bii base={150} />
      </Sequence>
      <Sequence from={189} durationInFrames={80}>
        <Beat2 base={189} />
      </Sequence>
      <Sequence from={290} durationInFrames={39}>
        <Beat3a base={290} />
      </Sequence>
      <Sequence from={329} durationInFrames={45}>
        <CompareCover base={329} />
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
