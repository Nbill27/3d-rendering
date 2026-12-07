// Beat times from librosa analysis of audio/final_mix.wav (2026-12-07).
// tempo 108.17 BPM, 104 beats. 108 BPM is close to the 120 BPM
// piano grid but driven mostly by VO onsets, so the pulse uses EVERY
// SECOND beat (~1.11 s) for a slow marsh sway, never every beat.
// Word timing still comes from Whisper (words.ts), never from librosa.
// Generated from librosa analysis of audio/final_mix.wav; do not hand-edit.
export const BEAT_TIMES: number[] = [
  0.597, 1.173, 1.803, 2.315, 2.880, 3.456, 4.107, 4.693,
  5.280, 5.813, 6.389, 6.965, 7.531, 8.192, 8.821, 9.451,
  10.005, 10.539, 11.061, 11.573, 12.107, 12.629, 13.141, 13.717,
  14.283, 14.816, 15.328, 15.851, 16.416, 16.992, 17.579, 18.240,
  18.848, 19.435, 19.947, 20.469, 21.067, 21.664, 22.219, 22.784,
  23.371, 23.957, 24.448, 25.024, 25.600, 26.069, 26.613, 27.211,
  27.829, 28.363, 29.024, 29.568, 30.208, 30.891, 31.371, 31.925,
  32.427, 32.928, 33.515, 34.091, 34.571, 35.157, 35.808, 36.448,
  37.003, 37.557, 38.069, 38.613, 39.147, 39.680, 40.256, 40.768,
  41.280, 41.813, 42.347, 42.837, 43.381, 43.936, 44.491, 45.035,
  45.728, 46.261, 46.805, 47.360, 47.904, 48.459, 48.971, 49.483,
  50.027, 50.517, 51.040, 51.467, 52.043, 52.587, 53.067, 53.611,
  54.240, 54.805, 55.371, 55.925, 56.480, 57.035, 57.589, 58.112,
];
export const BEAT_BPM = 108.17;
/** Gentle pulse 0..1: soft attack on every second beat, exp decay.
 *  t is seconds. Pulse peaks at each 2nd beat and falls to ~0.05
 *  after 0.8 s, so the world breathes at ~54 BPM, never at 108. */
export const beatPulse = (t: number): number => {
  let p = 0;
  for (let i = 0; i < BEAT_TIMES.length; i += 2) {
    const dt = t - BEAT_TIMES[i];
    if (dt < 0) break;
    if (dt < 0.8) p = Math.max(p, Math.exp(-3.2 * dt));
  }
  return p;
};
