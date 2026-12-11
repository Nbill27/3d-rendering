// Beat times from librosa analysis of audio/final_mix.wav (2026-12-11).
// tempo 107.67 BPM, 116 beats. The pulse uses EVERY
// SECOND beat (~1.1 s) for a slow sway, never every beat.
// Word timing still comes from Whisper (words.ts), never from librosa.
// Generated from librosa analysis of audio/final_mix.wav; do not hand-edit.
export const BEAT_TIMES: number[] = [
  0.232, 0.813, 1.324, 1.974, 2.531, 3.019, 3.576, 4.156,
  4.690, 5.224, 5.782, 6.246, 6.803, 7.361, 7.872, 8.382,
  8.986, 9.520, 10.054, 10.565, 11.146, 11.726, 12.190, 12.701,
  13.235, 13.769, 14.303, 14.861, 15.395, 15.952, 16.486, 16.997,
  17.531, 18.065, 18.599, 19.133, 19.691, 20.248, 20.782, 21.339,
  21.966, 22.500, 23.127, 23.754, 24.288, 24.822, 25.356, 25.867,
  26.378, 26.958, 27.632, 28.212, 28.793, 29.373, 29.884, 30.488,
  31.045, 31.626, 32.206, 32.810, 33.367, 33.901, 34.528, 35.132,
  35.666, 36.200, 36.734, 37.291, 37.802, 38.383, 38.963, 39.497,
  40.031, 40.658, 41.215, 41.773, 42.330, 42.910, 43.445, 44.025,
  44.582, 45.116, 45.674, 46.208, 46.765, 47.345, 47.903, 48.506,
  49.110, 49.714, 50.225, 50.759, 51.339, 51.920, 52.570, 53.104,
  53.685, 54.242, 54.799, 55.356, 55.914, 56.494, 57.191, 57.818,
  58.352, 58.886, 59.420, 59.954, 60.581, 61.161, 61.719, 62.276,
  62.880, 63.437, 64.064, 64.644,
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
