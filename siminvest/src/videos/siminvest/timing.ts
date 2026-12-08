// Timing contract for SimInvestShort. All frames at 30fps: frame = round(seconds * 30).
// Word times come from transcript/verified.json (Whisper small, id, word timestamps),
// corrected against the audio. Segment 6 words "kamu"/"dapet" are estimated splits
// of the Whisper range 18.98-19.32, confirmed by the user 2026-12-08 14:40.
// Zero em dash (U+2014) and zero en dash (U+2013) anywhere in this file.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_FRAMES = 641; // 21.37s * 30 = 641.1, rounded down

export const GOLD = "#F5C518";
export const WHITE = "#FFFFFF";

// Face-safe text zones (speaker face in source footage sits at y 562-1162
// after upscale to 1080x1920; eyes ~y806, mouth ~y1012).
export const TOP_ZONE_Y = 250;
export const BOTTOM_ZONE_Y = 1200;
export const SAFE_BOTTOM = 1555;
export const SIDE_MARGIN = 64;

export type TimedWord = {
  text: string;
  start: number; // absolute frame
  repop?: number; // absolute frame of an emphasis re-pop (same word only)
};

export type BeatRange = { from: number; duration: number };
