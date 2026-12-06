// Beat times from librosa analysis of audio/final_mix.wav (2026-12-06).
// tempo 148.03 BPM, 136 beats. 148 BPM is almost certainly double-time
// of ~74 BPM, so the fire pulse uses EVERY SECOND beat (~0.81 s).
// Word timing still comes from Whisper (words.ts), never from librosa.
// Generated from audio/librosa_beats.json; do not hand-edit.
export const BEAT_TIMES: number[] = [
  0.032, 0.384, 0.832, 1.269, 1.675, 2.080, 2.517, 2.955,
  3.328, 3.755, 4.192, 4.587, 4.992, 5.397, 5.813, 6.261,
  6.667, 7.072, 7.477, 7.840, 8.181, 8.619, 8.992, 9.365,
  9.739, 10.123, 10.507, 10.912, 11.317, 11.765, 12.139, 12.512,
  12.917, 13.323, 13.749, 14.155, 14.549, 14.923, 15.307, 15.701,
  16.085, 16.480, 16.875, 17.269, 17.675, 18.112, 18.549, 18.987,
  19.413, 19.776, 20.160, 20.501, 20.853, 21.227, 21.600, 21.963,
  22.347, 22.720, 23.136, 23.584, 24.032, 24.480, 24.896, 25.344,
  25.781, 26.133, 26.539, 26.944, 27.445, 27.840, 28.224, 28.629,
  29.035, 29.440, 29.856, 30.229, 30.656, 31.072, 31.509, 31.872,
  32.256, 32.629, 33.013, 33.440, 33.845, 34.240, 34.624, 35.008,
  35.381, 35.787, 36.203, 36.619, 37.056, 37.504, 37.899, 38.272,
  38.635, 39.040, 39.456, 39.893, 40.213, 40.608, 40.992, 41.376,
  41.760, 42.176, 42.656, 43.029, 43.477, 43.872, 44.267, 44.651,
  45.077, 45.461, 45.867, 46.251, 46.613, 47.051, 47.467, 47.936,
  48.320, 48.757, 49.163, 49.632, 50.048, 50.421, 50.773, 51.125,
  51.499, 51.947, 52.341, 52.736, 53.195, 53.611, 54.027, 54.389,
];
export const BEAT_BPM = 148.03;
/** Fire/glow pulse 0..1: sharp attack on every second beat, exp decay.
 *  t is seconds. Pulse peaks at each 2nd beat and falls to ~0.05
 *  after 0.6 s, so the flames throb at ~74 BPM, never at 148. */
export const beatPulse = (t: number): number => {
  let p = 0;
  for (let i = 0; i < BEAT_TIMES.length; i += 2) {
    const dt = t - BEAT_TIMES[i];
    if (dt < 0) break;
    if (dt < 0.8) p = Math.max(p, Math.exp(-3.2 * dt));
  }
  return p;
};
