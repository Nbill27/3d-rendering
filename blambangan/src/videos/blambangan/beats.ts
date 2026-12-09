// Beat times from librosa analysis of audio/final_mix.wav (2026-12-09).
// tempo 107.67 BPM, 141 beats. The pulse uses EVERY
// SECOND beat (~1.1 s) for a slow sway, never every beat.
// Word timing still comes from Whisper (words.ts), never from librosa.
// Generated from librosa analysis of audio/final_mix.wav; do not hand-edit.
export const BEAT_TIMES: number[] = [
  0.116, 0.743, 1.347, 1.927, 2.485, 3.042, 3.576, 4.110,
  4.644, 5.178, 5.759, 6.316, 6.920, 7.500, 8.057, 8.568,
  9.079, 9.636, 10.170, 10.751, 11.331, 11.865, 12.423, 13.003,
  13.607, 14.211, 14.791, 15.395, 15.906, 16.463, 17.020, 17.578,
  18.158, 18.646, 19.226, 19.714, 20.248, 20.805, 21.362, 21.920,
  22.477, 22.988, 23.545, 24.079, 24.613, 25.147, 25.751, 26.331,
  26.842, 27.330, 27.887, 28.398, 28.955, 29.513, 30.070, 30.650,
  31.231, 31.811, 32.461, 32.949, 33.506, 34.064, 34.551, 35.062,
  35.643, 36.223, 36.804, 37.314, 37.872, 38.452, 39.079, 39.636,
  40.217, 40.705, 41.262, 41.889, 42.516, 43.119, 43.654, 44.280,
  44.838, 45.395, 45.952, 46.510, 47.020, 47.531, 48.065, 48.599,
  49.133, 49.667, 50.225, 50.828, 51.386, 51.943, 52.500, 52.965,
  53.476, 54.033, 54.544, 55.147, 55.705, 56.285, 56.796, 57.353,
  58.003, 58.538, 59.025, 59.536, 60.047, 60.558, 61.138, 61.719,
  62.276, 62.856, 63.437, 64.017, 64.528, 65.039, 65.550, 66.061,
  66.572, 67.129, 67.640, 68.243, 68.801, 69.404, 69.985, 70.565,
  71.053, 71.610, 72.168, 72.725, 73.282, 73.909, 74.397, 74.931,
  75.535, 76.092, 76.696, 77.276, 77.833,
];
export const BEAT_BPM = 107.67;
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
