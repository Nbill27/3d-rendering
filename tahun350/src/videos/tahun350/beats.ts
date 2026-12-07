// Beat times from librosa analysis of audio/final_mix.wav (2026-12-08).
// tempo 103.36 BPM, 125 beats. The pulse uses EVERY
// SECOND beat (~1.1 s) for a slow sway, never every beat.
// Word timing still comes from Whisper (words.ts), never from librosa.
// Generated from librosa analysis of audio/final_mix.wav; do not hand-edit.
export const BEAT_TIMES: number[] = [
  0.070, 0.604, 1.161, 1.695, 2.252, 2.833, 3.413, 3.947,
  4.481, 4.992, 5.503, 6.130, 6.734, 7.314, 7.872, 8.382,
  8.916, 9.567, 10.263, 10.797, 11.355, 11.865, 12.446, 13.073,
  13.700, 14.234, 14.791, 15.348, 15.882, 16.509, 17.043, 17.554,
  18.158, 18.715, 19.249, 19.783, 20.364, 20.875, 21.432, 21.966,
  22.477, 23.011, 23.615, 24.218, 24.776, 25.356, 26.006, 26.610,
  27.191, 27.701, 28.235, 28.793, 29.304, 29.838, 30.465, 31.045,
  31.602, 32.229, 32.810, 33.390, 33.948, 34.551, 35.039, 35.619,
  36.223, 36.804, 37.384, 38.011, 38.638, 39.311, 39.915, 40.472,
  41.006, 41.657, 42.260, 42.841, 43.421, 43.979, 44.559, 45.140,
  45.743, 46.254, 46.835, 47.392, 47.972, 48.506, 49.087, 49.667,
  50.248, 50.852, 51.432, 52.013, 52.663, 53.220, 53.777, 54.381,
  54.962, 55.565, 56.099, 56.657, 57.191, 57.748, 58.352, 58.979,
  59.559, 60.140, 60.767, 61.324, 61.904, 62.485, 63.065, 63.576,
  64.134, 64.691, 65.341, 65.898, 66.502, 67.082, 67.640, 68.197,
  68.754, 69.288, 69.822, 70.380, 70.960,
];
export const BEAT_BPM = 103.36;
/** Gentle pulse 0..1: soft attack on every second beat, exp decay.
 *  t is seconds. Pulse peaks at each 2nd beat and falls to ~0.05
 *  after 0.8 s, so the world breathes at ~half the beat rate, never at full BPM. */
export const beatPulse = (t: number): number => {
  let p = 0;
  for (let i = 0; i < BEAT_TIMES.length; i += 2) {
    const dt = t - BEAT_TIMES[i];
    if (dt < 0) break;
    if (dt < 0.8) p = Math.max(p, Math.exp(-3.2 * dt));
  }
  return p;
};
