// Shared motion components for SimInvestShort.
// Motion law: keyword pop 8 frames, scale 115% to 100%, opacity 0 to 1,
// cubic-bezier(0.16, 1, 0.3, 1), then dead stop, no overshoot, no bounce.
// Every interpolate is clamped. All motion derives from useCurrentFrame().
// Zero em dash (U+2014) and zero en dash (U+2013) anywhere in this file.
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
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

// Font faces v6 (typography-motion hierarchy + 6-reference study):
// serifDisplay = Noto Serif Display Black Italic, giant keywords;
// serif = Noto Serif SemiBold Italic, small connector words;
// sans = Poppins ExtraBold (kept for the calm outro only).
export const SERIF_DISPLAY = "'Noto Serif Display', serif";
export const SERIF = "'Noto Serif', serif";
export const SANS = "'Poppins', sans-serif";

export const Word: React.FC<{
  word: TimedWord;
  base: number; // absolute frame offset of the enclosing Sequence
  size: number;
  color: string;
  font?: "sans" | "serif" | "serifDisplay";
  glow?: boolean; // gold glow behind giant keywords, like the references
}> = ({ word, base, size, color, font = "sans", glow = false }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const t = popProgress(abs, word.start);
  let scale = interpolate(t, [0, 1], [1.15, 1]);
  if (word.repop !== undefined && abs >= word.repop) {
    const t2 = popProgress(abs, word.repop);
    scale *= interpolate(t2, [0, 1], [1.12, 1]);
  }
  const fontFamily = font === "serifDisplay" ? SERIF_DISPLAY : font === "serif" ? SERIF : SANS;
  const fontWeight = font === "serifDisplay" ? 900 : font === "serif" ? 600 : 800;
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily,
        fontWeight,
        fontStyle: font === "sans" ? "normal" : "italic",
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
        // Giant keywords also get a gold glow, like the references.
        textShadow: glow
          ? "0 2px 10px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9), 0 0 28px rgba(245,197,24,0.5)"
          : "0 2px 10px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)",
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
  font?: "sans" | "serif" | "serifDisplay";
  glow?: boolean;
}> = ({ words, base, size, color, y, align = "left", rotate = 0, font = "sans", glow = false }) => {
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
        <Word key={`${w.text}-${i}`} word={w} base={base} size={size} color={color} font={font} glow={glow} />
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

// Comparison bars (beat 3b): two vertical bars on one shared baseline, no
// numbers anywhere. KAYA is taller than LONGEVITY, the picture of
// "longevity-nya di bawahmu". Bars grow from the baseline with the 8-frame
// pop easing: KAYA grows when "longevity-nya" is spoken, LONGEVITY grows
// when "di bawahmu" is spoken. Labels sit below the baseline. Heights and
// label size are props so the Split panel in v5 can use a shorter version
// (180/108/32) while the defaults keep the v3/v4 full cutaway (300/180/36).
export const CompareBars: React.FC<{
  base: number;
  kayaStart: number; // absolute frame
  longevityStart: number; // absolute frame
  baselineY: number; // absolute y of the shared baseline
  kayaH?: number;
  longH?: number;
  labelSize?: number;
}> = ({ base, kayaStart, longevityStart, baselineY, kayaH = 300, longH = 180, labelSize = 36 }) => {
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
    fontFamily: SERIF,
    fontWeight: 600,
    fontStyle: "italic",
    fontSize: labelSize,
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
          top: baselineY - kayaH,
          width: 260,
          height: kayaH,
          backgroundColor: GOLD,
          transform: `scaleY(${kayaT})`,
          transformOrigin: "bottom",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 570,
          top: baselineY - longH,
          width: 260,
          height: longH,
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

// Silhouette figures for the beat 3b comparison panel (v6, code-drawn, no
// AI, no stock, no copyrighted footage). One simple human figure stands on
// each bar: tall gold figure on the KAYA bar, shorter white figure on the
// LONGEVITY bar. Each figure rides its bar top as the bar grows (same
// pop easing as the bars), so the picture literally shows
// "longevity-nya di bawahmu". Figure height 90, width 54.
// FIX ronde 1: first version was 120 tall on baseline 700, so the gold
// figure's head covered the "d" of "di bawahmu." (stills f360/f370 scored
// 7.0). Figures are now shorter and the baseline is lower (750), so the
// tallest figure top sits 31px below the "di bawahmu." line.
export const FigurePair: React.FC<{
  base: number;
  kayaStart: number;
  longevityStart: number;
  baselineY: number;
  kayaH?: number;
  longH?: number;
}> = ({ base, kayaStart, longevityStart, baselineY, kayaH = 180, longH = 108 }) => {
  const frame = useCurrentFrame();
  const abs = frame + base;
  const kayaT = popProgress(abs, kayaStart);
  const longT = popProgress(abs, longevityStart);
  const figH = 90;
  const figW = 54;
  const figure = (top: number, left: number, fill: string, t: number): React.CSSProperties => ({
    position: "absolute",
    left,
    top,
    width: figW,
    height: figH,
    opacity: t,
    transform: `scale(${interpolate(t, [0, 1], [1.15, 1])})`,
    transformOrigin: "center bottom",
  });
  const shape = (fill: string): React.ReactNode => (
    <svg width={figW} height={figH} viewBox="0 0 54 90" fill="none">
      <circle cx="26" cy="14" r="12" fill={fill} />
      <path d="M26 27 C13.5 27 7.5 39 7.5 55.5 L7.5 90 L45 90 L45 55.5 C45 39 39 27 26 27 Z" fill={fill} />
    </svg>
  );
  return (
    <>
      <div style={figure(baselineY - kayaH * kayaT - figH, 353, GOLD, kayaT)}>{shape(GOLD)}</div>
      <div style={figure(baselineY - longH * longT - figH, 673, "rgba(255,255,255,0.45)", longT)}>
        {shape("rgba(255,255,255,0.45)")}
      </div>
    </>
  );
};

// Halftone dot texture for the beat 3b panel (motion-video-director §5
// textures). Static, subtle, code-drawn with a repeating radial gradient.
export const HalftoneDots: React.FC<{ width: number; height: number }> = ({ width, height }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      width,
      height,
      backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.07) 1.5px, transparent 1.6px)",
      backgroundSize: "22px 22px",
    }}
  />
);

// Snap Zoom adapted from video-effects-skill SnapZoom.tsx (04).
// Source: creep +0.03 over 12 frames, then a critically damped spring snap
// (stiffness 2700, damping 104, no overshoot) with PUNCH 0.62, then a
// continuing push, zooming about a point between the eyes and the mouth,
// blur from the per-frame zoom change, white bloom on impact.
// Adapted for this close-up: PUNCH 0.62 -> 0.12 (62 percent would cut the
// face out of frame), no white bloom (no flashes in this project), and the
// snap is transient (eases back to 1.0 by f289) instead of holding. Peak is
// about 1.17x relative to the continuous push, in line with the 130 percent
// punch-in of talking-head-editor. Cue is the second "fisik" (f247); the
// effect starts 2 frames before it, as the skill advises.
const SNAP_START = 245;
const SNAP_FRAME = 257;
const SNAP_HOLD_END = 273;
const SNAP_END = 289;
const SNAP_PEAK = 1.17;

function snapScale(frame: number): number {
  if (frame < SNAP_START) {
    return 1;
  }
  if (frame < SNAP_FRAME) {
    return 1 + 0.03 * ((frame - SNAP_START) / (SNAP_FRAME - SNAP_START));
  }
  if (frame < SNAP_HOLD_END) {
    const s = spring({
      frame: frame - SNAP_FRAME,
      fps: 30,
      config: { stiffness: 2700, damping: 104, mass: 1 },
    });
    const push = 0.02 * Math.min(1, Math.max(0, (frame - 261) / 12));
    return 1 + 0.03 + 0.12 * s + push;
  }
  if (frame < SNAP_END) {
    const t = (frame - SNAP_HOLD_END) / (SNAP_END - SNAP_HOLD_END);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    return interpolate(e, [0, 1], [SNAP_PEAK, 1]);
  }
  return 1;
}

export function snapZoomAt(frame: number): { scale: number; blur: number } {
  const scale = snapScale(frame);
  const prev = snapScale(frame - 1);
  const blur = Math.min(4, Math.abs(scale - prev) * 16);
  return { scale, blur };
}

// Zoom Through Cut adapted from video-effects-skill ZoomThroughCut.tsx (13).
// Source: zoom in 1x to 4.2x with a radial streak blur over 16 frames, cut
// on the blur peak to another moment of the take, zoom out, white bloom on
// the cut. Adapted: only the zoom-in half is used (6 frames f401-407, cut
// to the black card at the peak); scale only +5 percent and plain gaussian
// blur (4px at peak) instead of 4.2x and a radial streak canvas; no white
// bloom; no 12-second jump (audio must stay in sync, and the source itself
// notes a continuous source cuts on the same moment).
// FIX ronde 1: the first version ran 12 frames f395-407 with 10px peak blur
// and read as out of focus (still f404 scored 6.0). A uniform gaussian blur
// blurs the face too, unlike the source's masked radial streak that keeps
// the face sharp, so the ramp is now half as long and less than half as
// strong: the last visible frame (f406) carries about 2.8px.
export function zoomThroughAt(frame: number): { scale: number; blur: number } {
  const START = 401;
  const CUT = 407;
  if (frame < START || frame >= CUT) {
    return { scale: 1, blur: 0 };
  }
  const t = (frame - START) / (CUT - START);
  return { scale: 1 + 0.05 * t * t * t, blur: 4 * t * t };
}
