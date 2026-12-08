// Shared motion components for SimInvestShort.
// Motion law: keyword pop 8 frames, scale 115% to 100%, opacity 0 to 1,
// cubic-bezier(0.16, 1, 0.3, 1), then dead stop, no overshoot, no bounce.
// Every interpolate is clamped. All motion derives from useCurrentFrame().
// Zero em dash (U+2014) and zero en dash (U+2013) anywhere in this file.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { GOLD, SIDE_MARGIN, TimedWord, WIDTH } from "./timing";

const POP_EASING = Easing.bezier(0.16, 1, 0.3, 1);
const POP_FRAMES = 8;

function popProgress(abs: number, start: number): number {
  return interpolate(abs, [start, start + POP_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: POP_EASING,
  });
}

export const Word: React.FC<{
  word: TimedWord;
  base: number; // absolute frame offset of the enclosing Sequence
  size: number;
  color: string;
}> = ({ word, base, size, color }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const t = popProgress(abs, word.start);
  let scale = interpolate(t, [0, 1], [1.15, 1]);
  if (word.repop !== undefined && abs >= word.repop) {
    const t2 = popProgress(abs, word.repop);
    scale *= interpolate(t2, [0, 1], [1.12, 1]);
  }
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: "Poppins, sans-serif",
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: "-0.02em",
        color,
        opacity: t,
        transform: `scale(${scale})`,
        transformOrigin: "center",
        marginRight: size * 0.28,
        whiteSpace: "nowrap",
        // Dark halo so white/gold text stays readable over the bright
        // background screen in the source footage (e.g. UNLIMITED, @sim_invest).
        textShadow:
          "0 2px 10px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)",
      }}
    >
      {word.text}
    </span>
  );
};

export const Line: React.FC<{
  words: TimedWord[];
  base: number;
  size: number;
  color: string;
  y: number;
  align?: "left" | "center";
  rotate?: number;
}> = ({ words, base, size, color, y, align = "left", rotate = 0 }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: SIDE_MARGIN,
        top: y,
        width: WIDTH - SIDE_MARGIN * 2,
        display: "flex",
        flexDirection: "row",
        flexWrap: "nowrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        transform: rotate !== 0 ? `rotate(${rotate}deg)` : undefined,
        transformOrigin: "center",
      }}
    >
      {words.map((w, i) => (
        <Word key={`${w.text}-${i}`} word={w} base={base} size={size} color={color} />
      ))}
    </div>
  );
};

// Dumbbell icon drawn from code (SVG stroke only). Gold, pops with OLAHRAGA.
export const DumbbellIcon: React.FC<{
  start: number; // absolute frame
  base: number;
  x: number;
  y: number;
  size: number;
}> = ({ start, base, x, y, size }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const t = popProgress(abs, start);
  const scale = interpolate(t, [0, 1], [1.15, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size * 0.5,
        opacity: t,
        transform: `scale(${scale})`,
        transformOrigin: "center",
      }}
    >
      <svg width={size} height={size * 0.5} viewBox="0 0 120 60" fill="none">
        <rect x="34" y="26" width="52" height="8" rx="4" fill={GOLD} />
        <rect x="8" y="12" width="10" height="36" rx="3" fill={GOLD} />
        <rect x="20" y="18" width="9" height="24" rx="3" fill={GOLD} />
        <rect x="91" y="18" width="9" height="24" rx="3" fill={GOLD} />
        <rect x="102" y="12" width="10" height="36" rx="3" fill={GOLD} />
      </svg>
    </div>
  );
};

// Down arrow (beat 3b, the "below" metaphor). Gold stroke, pops with LONGEVITY.
export const DownArrow: React.FC<{
  start: number;
  base: number;
  x: number;
  y: number;
  size: number;
}> = ({ start, base, x, y, size }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const t = popProgress(abs, start);
  const scale = interpolate(t, [0, 1], [1.15, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size * 0.5,
        opacity: t,
        transform: `scale(${scale})`,
        transformOrigin: "center",
      }}
    >
      <svg width={size} height={size * 0.5} viewBox="0 0 120 60" fill="none">
        <path
          d="M14 12 L60 48 L106 12"
          stroke={GOLD}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// Upgrade progress bar (beat 1b): thin track + gold fill. The fill charges
// from 0 to 100 percent over [fillStart, fillEnd] and holds full after.
// Metaphor for the spoken word "upgrade": the bar reaches full exactly
// when UPGRADE pops. No numbers, no text, no face overlap (it sits in the
// top face-safe zone, just below the UPGRADE keyword).
export const UpgradeBar: React.FC<{
  fillStart: number; // absolute frame, fill begins
  fillEnd: number; // absolute frame, fill reaches 100 percent
  base: number;
  x: number;
  y: number;
  width: number;
  height: number;
}> = ({ fillStart, fillEnd, base, x, y, width, height }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const appear = popProgress(abs, fillStart);
  const fill = interpolate(abs, [fillStart, fillEnd], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: POP_EASING,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        opacity: appear,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: height / 2,
          backgroundColor: "rgba(255,255,255,0.22)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height,
          width: `${fill}%`,
          borderRadius: height / 2,
          backgroundColor: GOLD,
        }}
      />
    </div>
  );
};

// Heartbeat pulse line (beat 2): a thin gold ECG line with one spike.
// At each token start the spike dot flashes and the line gives one small
// beat (scale 1 to 1.12 and back over 12 frames), synced to the spoken
// repetition fisik, fit, fisik, fit. No extra words are written on screen.
export const HeartbeatPulse: React.FC<{
  starts: number[]; // absolute frames, one beat per spoken token
  base: number;
  y: number;
}> = ({ starts, base, y }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const appear = popProgress(abs, starts[0]);
  let env = 0;
  for (const s of starts) {
    const e = interpolate(abs, [s, s + 4, s + 12], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    env = Math.max(env, e);
  }
  const scale = 1 + 0.12 * env;
  const dotR = 6 + 12 * env;
  return (
    <div
      style={{
        position: "absolute",
        left: SIDE_MARGIN,
        top: y,
        width: WIDTH - SIDE_MARGIN * 2,
        height: 40,
        opacity: appear,
        transform: `scale(${scale})`,
        transformOrigin: "center",
      }}
    >
      <svg width={WIDTH - SIDE_MARGIN * 2} height={40} viewBox="0 0 952 40" fill="none">
        <path
          d="M0 20 H420 L448 4 L476 36 L504 20 H952"
          stroke={GOLD}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={462} cy={20} r={dotR} fill={GOLD} opacity={env} />
      </svg>
    </div>
  );
};

// Comparison bars (beat 3b): two vertical bars on one shared baseline, no
// numbers anywhere. KAYA is taller than LONGEVITY, the picture of
// "longevity-nya di bawahmu". Bars grow from the baseline with the 8-frame
// pop easing: KAYA grows when "longevity-nya" is spoken, LONGEVITY grows
// when "di bawahmu" is spoken. Labels sit below the baseline.
export const CompareBars: React.FC<{
  base: number;
  kayaStart: number; // absolute frame
  longevityStart: number; // absolute frame
  baselineY: number; // absolute y of the shared baseline
}> = ({ base, kayaStart, longevityStart, baselineY }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const kayaT = popProgress(abs, kayaStart);
  const longT = popProgress(abs, longevityStart);
  const labelStyle = (
    x: number,
    color: string,
    t: number,
  ): React.CSSProperties => ({
    position: "absolute",
    left: x,
    top: baselineY + 20,
    width: 260,
    textAlign: "center",
    fontFamily: "Poppins, sans-serif",
    fontWeight: 800,
    fontSize: 36,
    lineHeight: 1.05,
    letterSpacing: "-0.02em",
    color,
    opacity: t,
    textShadow: "0 2px 10px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)",
  });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 250,
          top: baselineY - 300,
          width: 260,
          height: 300,
          backgroundColor: GOLD,
          transform: `scaleY(${kayaT})`,
          transformOrigin: "bottom",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 570,
          top: baselineY - 180,
          width: 260,
          height: 180,
          backgroundColor: "rgba(255,255,255,0.45)",
          transform: `scaleY(${longT})`,
          transformOrigin: "bottom",
        }}
      />
      <div style={labelStyle(250, GOLD, kayaT)}>KAYA</div>
      <div style={labelStyle(570, "#FFFFFF", longT)}>LONGEVITY</div>
    </>
  );
};

// Pulse line (beat 5): a thin gold ECG-style line revealed left to right
// over 15 frames, synced to the word OLAHRAGA. Deterministic clip reveal.
export const PulseLine: React.FC<{
  start: number; // absolute frame
  base: number;
  y: number;
}> = ({ start, base, y }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const reveal = interpolate(abs, [start, start + 15], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: SIDE_MARGIN,
        top: y,
        width: WIDTH - SIDE_MARGIN * 2,
        height: 40,
        clipPath: `inset(0 ${reveal}% 0 0)`,
      }}
    >
      <svg width={WIDTH - SIDE_MARGIN * 2} height={40} viewBox="0 0 952 40" fill="none">
        <path
          d="M0 20 H300 L330 4 L362 36 L392 20 H952"
          stroke={GOLD}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
